import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Optional
from telethon import TelegramClient, events
from telethon.tl.types import Channel, Chat
from tenacity import retry, stop_after_attempt, wait_exponential
from .config import config
from .parser import MessageParser
from .pdf_handler import OCRPipeline
from .persistence import Database
from .models import JobCreate, JobStatus

logger = logging.getLogger(__name__)


class TelegramIngestionClient:
    def __init__(self):
        self.config = config
        self.settings = config.settings
        
        if not self.settings.telegram_api_id or not self.settings.telegram_api_hash:
            raise ValueError("Telegram API credentials not configured. Check .env file.")
        
        self.client = TelegramClient(
            self.settings.telegram_session_name,
            self.settings.telegram_api_id,
            self.settings.telegram_api_hash
        )
        
        self.parser = MessageParser()
        self.ocr_pipeline = OCRPipeline()
        self.ocr_pipeline.initialize(config.downloads_dir)
        self.db = Database()
        
        self.channels_to_monitor = self.config.channels
        self.running = False
    
    async def start(self):
        await self.client.start()
        await self.db.init_db()
        logger.info("Telegram client started")
    
    async def stop(self):
        self.running = False
        await self.client.disconnect()
        await self.db.close()
        logger.info("Telegram client stopped")
    
    async def get_channel_entity(self, channel_identifier: str):
        try:
            entity = await self.client.get_entity(channel_identifier)
            return entity
        except Exception as e:
            logger.error(f"Failed to get entity for {channel_identifier}: {e}")
            return None
    
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def process_message(self, message, channel_name: str) -> Optional[int]:
        try:
            if not message.text and not message.document:
                logger.debug(f"Skipping message {message.id} - no text or document")
                return None
            
            message_text = message.text or ""
            
            if await self.db.job_exists(channel_name, message.id):
                logger.debug(f"Message {message.id} from {channel_name} already processed")
                return None
            
            has_attachments = bool(message.document)
            
            parsed = self.parser.parse_message(message_text, has_attachments)
            
            if not parsed["is_job_posting"]:
                logger.debug(f"Message {message.id} not identified as job posting")
                return None
            
            attachment_paths = []
            ocr_text = None
            
            if has_attachments:
                try:
                    logger.info(f"Processing attachment for message {message.id}")
                    attachment_result = await self.ocr_pipeline.process_attachment(
                        message, channel_name, message.id
                    )
                    
                    if attachment_result["downloaded"] and attachment_result["file_path"]:
                        attachment_paths.append(attachment_result["file_path"])
                    
                    if attachment_result["extracted_text"]:
                        ocr_text = attachment_result["extracted_text"]
                    elif attachment_result["ocr_text"]:
                        ocr_text = attachment_result["ocr_text"]
                    
                    if ocr_text:
                        ocr_parsed = self.parser.parse_message(ocr_text, False)
                        parsed["title"] = parsed["title"] or ocr_parsed.get("title")
                        parsed["company"] = parsed["company"] or ocr_parsed.get("company")
                        parsed["location"] = parsed["location"] or ocr_parsed.get("location")
                        parsed["salary"] = parsed["salary"] or ocr_parsed.get("salary")
                        parsed["email"] = parsed["email"] or ocr_parsed.get("email")
                        
                        if ocr_parsed.get("skills"):
                            parsed["skills"].extend(ocr_parsed["skills"])
                            parsed["skills"] = list(set(parsed["skills"]))
                
                except Exception as e:
                    logger.error(f"Failed to process attachment for message {message.id}: {e}")
            
            message_url = None
            if hasattr(message.peer_id, 'channel_id'):
                message_url = f"https://t.me/c/{message.peer_id.channel_id}/{message.id}"
            
            job_data = JobCreate(
                source_channel=channel_name,
                source_message_id=message.id,
                source_url=message_url,
                raw_message=message_text,
                title=parsed.get("title"),
                company=parsed.get("company"),
                location=parsed.get("location"),
                job_type=parsed.get("job_type"),
                salary=parsed.get("salary"),
                description=parsed.get("description"),
                email=parsed.get("email"),
                apply_url=parsed.get("apply_url"),
                skills=parsed.get("skills", []),
                keywords=parsed.get("keywords", []),
                confidence_score=parsed.get("confidence_score", 0.0),
                has_attachments=has_attachments,
                attachment_paths=attachment_paths,
                ocr_text=ocr_text
            )
            
            job = await self.db.create_job(job_data)
            
            logger.info(
                f"Ingested job {job.id} from {channel_name} "
                f"(confidence: {job.confidence_score:.2f}, title: {job.title})"
            )
            
            await asyncio.sleep(self.settings.rate_limit_download_delay)
            
            return job.id
        
        except Exception as e:
            logger.error(f"Error processing message {message.id} from {channel_name}: {e}", exc_info=True)
            return None
    
    async def fetch_channel_messages(
        self, channel_identifier: str, limit: Optional[int] = None
    ) -> int:
        try:
            entity = await self.get_channel_entity(channel_identifier)
            if not entity:
                logger.warning(f"Could not get entity for {channel_identifier}")
                return 0
            
            channel_name = getattr(entity, 'username', None) or str(entity.id)
            
            checkpoint = None
            if self.config.resume_enabled:
                checkpoint = await self.db.get_checkpoint(channel_name)
            
            min_id = checkpoint.last_message_id if checkpoint else 0
            
            message_limit = limit or self.config.messages_per_poll
            
            cutoff_date = datetime.now() - timedelta(days=self.config.message_age_limit_days)
            
            messages_processed = 0
            last_message_id = min_id
            
            logger.info(
                f"Fetching messages from {channel_name} "
                f"(min_id: {min_id}, limit: {message_limit})"
            )
            
            async for message in self.client.iter_messages(
                entity, limit=message_limit, min_id=min_id
            ):
                if message.date < cutoff_date:
                    logger.debug(f"Message {message.id} too old, skipping")
                    continue
                
                job_id = await self.process_message(message, channel_name)
                
                if job_id:
                    messages_processed += 1
                
                last_message_id = max(last_message_id, message.id)
                
                await asyncio.sleep(1 / self.settings.rate_limit_messages_per_second)
            
            if last_message_id > min_id:
                await self.db.update_checkpoint(channel_name, last_message_id)
            
            logger.info(
                f"Processed {messages_processed} job postings from {channel_name} "
                f"(last_id: {last_message_id})"
            )
            
            return messages_processed
        
        except Exception as e:
            logger.error(f"Error fetching messages from {channel_identifier}: {e}", exc_info=True)
            return 0
    
    async def poll_all_channels(self):
        total_processed = 0
        
        for channel in self.channels_to_monitor:
            if not self.running:
                break
            
            logger.info(f"Polling channel: {channel}")
            
            try:
                count = await self.fetch_channel_messages(channel)
                total_processed += count
            except Exception as e:
                logger.error(f"Error polling channel {channel}: {e}")
                continue
        
        logger.info(f"Poll cycle complete. Total jobs processed: {total_processed}")
        return total_processed
    
    async def run_continuous(self):
        self.running = True
        logger.info("Starting continuous polling...")
        
        while self.running:
            try:
                await self.poll_all_channels()
                
                logger.info(f"Sleeping for {self.config.poll_interval} seconds...")
                await asyncio.sleep(self.config.poll_interval)
            
            except KeyboardInterrupt:
                logger.info("Received interrupt signal")
                break
            except Exception as e:
                logger.error(f"Error in polling loop: {e}", exc_info=True)
                await asyncio.sleep(self.settings.retry_delay)
        
        logger.info("Continuous polling stopped")
    
    async def setup_live_handlers(self):
        @self.client.on(events.NewMessage(chats=self.channels_to_monitor))
        async def handler(event):
            logger.info(f"New message received: {event.message.id}")
            
            channel_name = None
            try:
                chat = await event.get_chat()
                channel_name = getattr(chat, 'username', None) or str(chat.id)
            except:
                channel_name = str(event.chat_id)
            
            await self.process_message(event.message, channel_name)
        
        logger.info("Live message handlers set up")
    
    async def run_live(self):
        await self.setup_live_handlers()
        self.running = True
        logger.info("Running in live mode. Press Ctrl+C to stop.")
        
        try:
            await self.client.run_until_disconnected()
        except KeyboardInterrupt:
            logger.info("Received interrupt signal")
        finally:
            self.running = False
