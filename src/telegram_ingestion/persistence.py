import logging
from typing import Optional, List
from datetime import datetime
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select, update
from .models import Base, Job, MessageCheckpoint, JobCreate
from .config import config

logger = logging.getLogger(__name__)


class Database:
    def __init__(self, database_url: Optional[str] = None):
        self.database_url = database_url or config.settings.database_url
        self.engine = create_async_engine(self.database_url, echo=False)
        self.async_session = sessionmaker(
            self.engine, class_=AsyncSession, expire_on_commit=False
        )
    
    async def init_db(self):
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database initialized")
    
    async def close(self):
        await self.engine.dispose()
    
    async def create_job(self, job_data: JobCreate) -> Job:
        async with self.async_session() as session:
            job = Job(
                source_channel=job_data.source_channel,
                source_message_id=job_data.source_message_id,
                source_url=job_data.source_url,
                raw_message=job_data.raw_message,
                title=job_data.title,
                company=job_data.company,
                location=job_data.location,
                job_type=job_data.job_type,
                salary=job_data.salary,
                description=job_data.description,
                requirements=job_data.requirements,
                email=job_data.email,
                apply_url=job_data.apply_url,
                contact_info=job_data.contact_info,
                skills=job_data.skills,
                keywords=job_data.keywords,
                confidence_score=job_data.confidence_score,
                has_attachments=job_data.has_attachments,
                attachment_paths=job_data.attachment_paths,
                ocr_text=job_data.ocr_text,
            )
            session.add(job)
            await session.commit()
            await session.refresh(job)
            logger.info(f"Created job {job.id} from {job.source_channel}/{job.source_message_id}")
            return job
    
    async def get_job_by_id(self, job_id: int) -> Optional[Job]:
        async with self.async_session() as session:
            result = await session.execute(select(Job).where(Job.id == job_id))
            return result.scalar_one_or_none()
    
    async def get_jobs_by_channel(self, channel: str, limit: int = 100) -> List[Job]:
        async with self.async_session() as session:
            result = await session.execute(
                select(Job)
                .where(Job.source_channel == channel)
                .order_by(Job.created_at.desc())
                .limit(limit)
            )
            return result.scalars().all()
    
    async def update_job_status(
        self, job_id: int, status: str, error_message: Optional[str] = None
    ):
        async with self.async_session() as session:
            await session.execute(
                update(Job)
                .where(Job.id == job_id)
                .values(
                    status=status,
                    error_message=error_message,
                    updated_at=datetime.utcnow()
                )
            )
            await session.commit()
            logger.info(f"Updated job {job_id} status to {status}")
    
    async def increment_retry_count(self, job_id: int):
        async with self.async_session() as session:
            result = await session.execute(select(Job).where(Job.id == job_id))
            job = result.scalar_one_or_none()
            if job:
                job.retry_count += 1
                job.updated_at = datetime.utcnow()
                await session.commit()
                logger.info(f"Incremented retry count for job {job_id} to {job.retry_count}")
    
    async def get_checkpoint(self, channel: str) -> Optional[MessageCheckpoint]:
        async with self.async_session() as session:
            result = await session.execute(
                select(MessageCheckpoint).where(MessageCheckpoint.channel == channel)
            )
            return result.scalar_one_or_none()
    
    async def update_checkpoint(self, channel: str, last_message_id: int):
        async with self.async_session() as session:
            result = await session.execute(
                select(MessageCheckpoint).where(MessageCheckpoint.channel == channel)
            )
            checkpoint = result.scalar_one_or_none()
            
            if checkpoint:
                checkpoint.last_message_id = last_message_id
                checkpoint.last_processed_at = datetime.utcnow()
                checkpoint.updated_at = datetime.utcnow()
            else:
                checkpoint = MessageCheckpoint(
                    channel=channel,
                    last_message_id=last_message_id,
                    last_processed_at=datetime.utcnow()
                )
                session.add(checkpoint)
            
            await session.commit()
            logger.info(f"Updated checkpoint for {channel} to message {last_message_id}")
    
    async def job_exists(self, channel: str, message_id: int) -> bool:
        async with self.async_session() as session:
            result = await session.execute(
                select(Job)
                .where(Job.source_channel == channel)
                .where(Job.source_message_id == message_id)
            )
            return result.scalar_one_or_none() is not None
