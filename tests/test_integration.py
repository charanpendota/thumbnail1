import os
import pytest
from unittest.mock import Mock, AsyncMock, patch, PropertyMock
from src.telegram_ingestion.client import TelegramIngestionClient
from src.telegram_ingestion.models import JobCreate


@pytest.fixture
def mock_config():
    from src.telegram_ingestion import config as config_module
    original_id = config_module.config.settings.telegram_api_id
    original_hash = config_module.config.settings.telegram_api_hash
    config_module.config.settings.telegram_api_id = 12345
    config_module.config.settings.telegram_api_hash = 'test_hash'
    yield
    config_module.config.settings.telegram_api_id = original_id
    config_module.config.settings.telegram_api_hash = original_hash


class MockMessage:
    def __init__(self, id, text, document=None):
        self.id = id
        self.text = text
        self.document = document
        self.peer_id = Mock()
        self.peer_id.channel_id = 123456
        
        from datetime import datetime
        self.date = datetime.now()


class TestIntegration:
    @pytest.mark.asyncio
    async def test_process_valid_job_message(self, mock_config):
        with patch('src.telegram_ingestion.client.TelegramClient'):
            client = TelegramIngestionClient()
            client.db = AsyncMock()
            client.db.job_exists = AsyncMock(return_value=False)
            client.db.create_job = AsyncMock()
            
            mock_job = Mock()
            mock_job.id = 1
            mock_job.confidence_score = 0.8
            mock_job.title = "Python Developer"
            client.db.create_job.return_value = mock_job
            
            message = MockMessage(
                id=1,
                text="""
                We're hiring! Python Developer
                Full-time, Remote
                Salary: $100k-$120k
                Apply: jobs@test.com
                """
            )
            
            result = await client.process_message(message, "test_channel")
            
            assert result == 1
            client.db.create_job.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_process_non_job_message(self, mock_config):
        with patch('src.telegram_ingestion.client.TelegramClient'):
            client = TelegramIngestionClient()
            client.db = AsyncMock()
            client.db.job_exists = AsyncMock(return_value=False)
            client.db.create_job = AsyncMock()
            
            message = MockMessage(
                id=2,
                text="Just a random message about nothing in particular"
            )
            
            result = await client.process_message(message, "test_channel")
            
            assert result is None
            client.db.create_job.assert_not_called()
    
    @pytest.mark.asyncio
    async def test_skip_duplicate_message(self, mock_config):
        with patch('src.telegram_ingestion.client.TelegramClient'):
            client = TelegramIngestionClient()
            client.db = AsyncMock()
            client.db.job_exists = AsyncMock(return_value=True)
            client.db.create_job = AsyncMock()
            
            message = MockMessage(
                id=3,
                text="We're hiring! Developer position"
            )
            
            result = await client.process_message(message, "test_channel")
            
            assert result is None
            client.db.create_job.assert_not_called()
    
    @pytest.mark.asyncio
    async def test_process_message_with_attachment(self, mock_config):
        with patch('src.telegram_ingestion.client.TelegramClient'):
            client = TelegramIngestionClient()
            client.db = AsyncMock()
            client.db.job_exists = AsyncMock(return_value=False)
            client.db.create_job = AsyncMock()
            
            mock_job = Mock()
            mock_job.id = 4
            mock_job.confidence_score = 0.9
            mock_job.title = "DevOps Engineer"
            client.db.create_job.return_value = mock_job
            
            mock_document = Mock()
            mock_attribute = Mock()
            mock_attribute.file_name = "job_description.pdf"
            mock_document.attributes = [mock_attribute]
            mock_document.id = 999
            
            message = MockMessage(
                id=4,
                text="Senior DevOps Engineer - see PDF for details",
                document=mock_document
            )
            
            with patch.object(client.ocr_pipeline, 'process_attachment') as mock_process:
                mock_process.return_value = {
                    "downloaded": True,
                    "file_path": "/tmp/job_description.pdf",
                    "extracted_text": "Job requirements and description",
                    "ocr_text": None
                }
                
                result = await client.process_message(message, "test_channel")
                
                assert result == 4
                client.db.create_job.assert_called_once()
                
                call_args = client.db.create_job.call_args[0][0]
                assert call_args.has_attachments is True
                assert len(call_args.attachment_paths) > 0
    
    @pytest.mark.asyncio
    async def test_fetch_channel_messages_with_checkpoint(self, mock_config):
        with patch('src.telegram_ingestion.client.TelegramClient') as mock_client_class:
            mock_client = AsyncMock()
            mock_client_class.return_value = mock_client
            
            client = TelegramIngestionClient()
            client.client = mock_client
            client.db = AsyncMock()
            
            mock_checkpoint = Mock()
            mock_checkpoint.last_message_id = 100
            client.db.get_checkpoint = AsyncMock(return_value=mock_checkpoint)
            client.db.update_checkpoint = AsyncMock()
            
            mock_entity = Mock()
            mock_entity.username = "test_channel"
            mock_client.get_entity = AsyncMock(return_value=mock_entity)
            
            messages = [
                MockMessage(101, "Hiring Python Dev"),
                MockMessage(102, "Looking for Designer"),
            ]
            
            async def mock_iter_messages(*args, **kwargs):
                for msg in messages:
                    yield msg
            
            mock_client.iter_messages = mock_iter_messages
            
            with patch.object(client, 'process_message') as mock_process:
                mock_process.return_value = 1
                
                count = await client.fetch_channel_messages("@test_channel")
                
                assert mock_process.call_count == 2
                client.db.update_checkpoint.assert_called_once()
