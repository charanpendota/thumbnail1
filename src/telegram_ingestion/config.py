import os
from typing import List, Dict, Any
from pathlib import Path
import yaml
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()


class Settings(BaseModel):
    telegram_api_id: int = 0
    telegram_api_hash: str = ""
    telegram_bot_token: str = ""
    telegram_session_name: str = "telegram_ingestion"
    
    database_url: str = "sqlite+aiosqlite:///./telegram_jobs.db"
    
    log_level: str = "INFO"
    
    rate_limit_messages_per_second: int = 1
    rate_limit_download_delay: int = 2
    
    ocr_enabled: bool = True
    tesseract_cmd: str = "/usr/bin/tesseract"
    
    max_retries: int = 3
    retry_delay: int = 5
    
    class Config:
        case_sensitive = False
    
    @classmethod
    def from_env(cls):
        return cls(
            telegram_api_id=int(os.getenv("TELEGRAM_API_ID", "0")),
            telegram_api_hash=os.getenv("TELEGRAM_API_HASH", ""),
            telegram_bot_token=os.getenv("TELEGRAM_BOT_TOKEN", ""),
            telegram_session_name=os.getenv("TELEGRAM_SESSION_NAME", "telegram_ingestion"),
            database_url=os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./telegram_jobs.db"),
            log_level=os.getenv("LOG_LEVEL", "INFO"),
            rate_limit_messages_per_second=int(os.getenv("RATE_LIMIT_MESSAGES_PER_SECOND", "1")),
            rate_limit_download_delay=int(os.getenv("RATE_LIMIT_DOWNLOAD_DELAY", "2")),
            ocr_enabled=os.getenv("OCR_ENABLED", "true").lower() == "true",
            tesseract_cmd=os.getenv("TESSERACT_CMD", "/usr/bin/tesseract"),
            max_retries=int(os.getenv("MAX_RETRIES", "3")),
            retry_delay=int(os.getenv("RETRY_DELAY", "5")),
        )


class Config:
    def __init__(self):
        self.settings = Settings.from_env()
        self.project_root = Path(__file__).parent.parent.parent
        self.config_dir = self.project_root / "config"
        self.data_dir = self.project_root / "data"
        self.downloads_dir = self.data_dir / "downloads"
        
        self.data_dir.mkdir(exist_ok=True)
        self.downloads_dir.mkdir(exist_ok=True)
        
        self._channels_config = self._load_yaml("channels.yaml")
        self._keywords_config = self._load_yaml("keywords.yaml")
    
    def _load_yaml(self, filename: str) -> Dict[str, Any]:
        config_path = self.config_dir / filename
        if not config_path.exists():
            return {}
        
        with open(config_path, 'r') as f:
            return yaml.safe_load(f) or {}
    
    @property
    def channels(self) -> List[str]:
        return self._channels_config.get("channels", [])
    
    @property
    def channel_settings(self) -> Dict[str, Any]:
        return self._channels_config.get("settings", {})
    
    @property
    def job_keywords(self) -> Dict[str, List[str]]:
        return self._keywords_config.get("job_keywords", {})
    
    @property
    def extraction_patterns(self) -> Dict[str, Any]:
        return self._keywords_config.get("extraction_patterns", {})
    
    @property
    def scoring_weights(self) -> Dict[str, int]:
        return self._keywords_config.get("scoring", {})
    
    @property
    def min_keyword_matches(self) -> int:
        return self._keywords_config.get("min_keyword_matches", 2)
    
    @property
    def poll_interval(self) -> int:
        return self.channel_settings.get("poll_interval", 60)
    
    @property
    def messages_per_poll(self) -> int:
        return self.channel_settings.get("messages_per_poll", 100)
    
    @property
    def resume_enabled(self) -> bool:
        return self.channel_settings.get("resume_enabled", True)
    
    @property
    def message_age_limit_days(self) -> int:
        return self.channel_settings.get("message_age_limit_days", 30)


config = Config()
