import pytest
from datetime import datetime
from src.telegram_ingestion.persistence import Database
from src.telegram_ingestion.models import JobCreate, JobStatus


class TestDatabase:
    @pytest.fixture
    async def db(self):
        database = Database("sqlite+aiosqlite:///:memory:")
        await database.init_db()
        yield database
        await database.close()
    
    @pytest.mark.asyncio
    async def test_create_job(self, db):
        job_data = JobCreate(
            source_channel="@testchannel",
            source_message_id=123,
            raw_message="Test job posting",
            title="Python Developer",
            company="TestCorp",
            confidence_score=0.85
        )
        
        job = await db.create_job(job_data)
        
        assert job.id is not None
        assert job.source_channel == "@testchannel"
        assert job.source_message_id == 123
        assert job.title == "Python Developer"
        assert job.company == "TestCorp"
        assert job.confidence_score == 0.85
        assert job.status == JobStatus.PENDING.value
    
    @pytest.mark.asyncio
    async def test_get_job_by_id(self, db):
        job_data = JobCreate(
            source_channel="@testchannel",
            source_message_id=456,
            raw_message="Another test job"
        )
        
        created_job = await db.create_job(job_data)
        retrieved_job = await db.get_job_by_id(created_job.id)
        
        assert retrieved_job is not None
        assert retrieved_job.id == created_job.id
        assert retrieved_job.source_channel == "@testchannel"
    
    @pytest.mark.asyncio
    async def test_get_job_by_id_not_found(self, db):
        job = await db.get_job_by_id(99999)
        
        assert job is None
    
    @pytest.mark.asyncio
    async def test_get_jobs_by_channel(self, db):
        for i in range(5):
            job_data = JobCreate(
                source_channel="@channel1",
                source_message_id=i,
                raw_message=f"Job {i}"
            )
            await db.create_job(job_data)
        
        jobs = await db.get_jobs_by_channel("@channel1")
        
        assert len(jobs) == 5
        assert all(job.source_channel == "@channel1" for job in jobs)
    
    @pytest.mark.asyncio
    async def test_update_job_status(self, db):
        job_data = JobCreate(
            source_channel="@testchannel",
            source_message_id=789,
            raw_message="Test job"
        )
        
        job = await db.create_job(job_data)
        await db.update_job_status(job.id, JobStatus.COMPLETED.value)
        
        updated_job = await db.get_job_by_id(job.id)
        
        assert updated_job.status == JobStatus.COMPLETED.value
    
    @pytest.mark.asyncio
    async def test_update_job_status_with_error(self, db):
        job_data = JobCreate(
            source_channel="@testchannel",
            source_message_id=101,
            raw_message="Test job"
        )
        
        job = await db.create_job(job_data)
        error_msg = "Failed to process attachment"
        await db.update_job_status(job.id, JobStatus.FAILED.value, error_msg)
        
        updated_job = await db.get_job_by_id(job.id)
        
        assert updated_job.status == JobStatus.FAILED.value
        assert updated_job.error_message == error_msg
    
    @pytest.mark.asyncio
    async def test_increment_retry_count(self, db):
        job_data = JobCreate(
            source_channel="@testchannel",
            source_message_id=202,
            raw_message="Test job"
        )
        
        job = await db.create_job(job_data)
        
        await db.increment_retry_count(job.id)
        job1 = await db.get_job_by_id(job.id)
        assert job1.retry_count == 1
        
        await db.increment_retry_count(job.id)
        job2 = await db.get_job_by_id(job.id)
        assert job2.retry_count == 2
    
    @pytest.mark.asyncio
    async def test_checkpoint_operations(self, db):
        checkpoint = await db.get_checkpoint("@channel1")
        assert checkpoint is None
        
        await db.update_checkpoint("@channel1", 100)
        
        checkpoint = await db.get_checkpoint("@channel1")
        assert checkpoint is not None
        assert checkpoint.channel == "@channel1"
        assert checkpoint.last_message_id == 100
        
        await db.update_checkpoint("@channel1", 200)
        
        checkpoint = await db.get_checkpoint("@channel1")
        assert checkpoint.last_message_id == 200
    
    @pytest.mark.asyncio
    async def test_job_exists(self, db):
        exists_before = await db.job_exists("@channel1", 999)
        assert exists_before is False
        
        job_data = JobCreate(
            source_channel="@channel1",
            source_message_id=999,
            raw_message="Test job"
        )
        await db.create_job(job_data)
        
        exists_after = await db.job_exists("@channel1", 999)
        assert exists_after is True
    
    @pytest.mark.asyncio
    async def test_create_job_with_attachments(self, db):
        job_data = JobCreate(
            source_channel="@channel1",
            source_message_id=300,
            raw_message="Job with PDF",
            has_attachments=True,
            attachment_paths=["/path/to/file.pdf"],
            ocr_text="OCR extracted text from PDF"
        )
        
        job = await db.create_job(job_data)
        
        assert job.has_attachments is True
        assert len(job.attachment_paths) == 1
        assert job.attachment_paths[0] == "/path/to/file.pdf"
        assert job.ocr_text == "OCR extracted text from PDF"
    
    @pytest.mark.asyncio
    async def test_create_job_with_skills_and_keywords(self, db):
        job_data = JobCreate(
            source_channel="@channel1",
            source_message_id=400,
            raw_message="Job posting",
            skills=["python", "javascript", "aws"],
            keywords=["hiring", "developer", "remote"]
        )
        
        job = await db.create_job(job_data)
        
        assert len(job.skills) == 3
        assert "python" in job.skills
        assert len(job.keywords) == 3
        assert "hiring" in job.keywords
