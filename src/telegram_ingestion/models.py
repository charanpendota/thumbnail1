from datetime import datetime
from typing import Optional, List
from enum import Enum
from pydantic import BaseModel, Field
from sqlalchemy import Column, Integer, String, DateTime, Text, Float, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()


class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class JobType(str, Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    FREELANCE = "freelance"
    REMOTE = "remote"
    HYBRID = "hybrid"
    INTERNSHIP = "internship"
    TEMPORARY = "temporary"
    UNKNOWN = "unknown"


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    
    # Source information
    source_channel = Column(String(255), nullable=False)
    source_message_id = Column(Integer, nullable=False)
    source_url = Column(String(512))
    
    # Message content
    raw_message = Column(Text, nullable=False)
    parsed_at = Column(DateTime, default=datetime.utcnow)
    
    # Extracted fields
    title = Column(String(512))
    company = Column(String(255))
    location = Column(String(255))
    job_type = Column(String(50))
    salary = Column(String(255))
    description = Column(Text)
    requirements = Column(Text)
    
    # Contact information
    email = Column(String(255))
    apply_url = Column(String(512))
    contact_info = Column(Text)
    
    # Skills and keywords
    skills = Column(JSON)
    keywords = Column(JSON)
    
    # Confidence and scoring
    confidence_score = Column(Float, default=0.0)
    
    # Attachments
    has_attachments = Column(Boolean, default=False)
    attachment_paths = Column(JSON)
    ocr_text = Column(Text)
    
    # Status and metadata
    status = Column(String(50), default=JobStatus.PENDING.value)
    retry_count = Column(Integer, default=0)
    error_message = Column(Text)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class MessageCheckpoint(Base):
    __tablename__ = "message_checkpoints"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    channel = Column(String(255), nullable=False, unique=True)
    last_message_id = Column(Integer, nullable=False)
    last_processed_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class JobCreate(BaseModel):
    source_channel: str
    source_message_id: int
    source_url: Optional[str] = None
    raw_message: str
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    salary: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    email: Optional[str] = None
    apply_url: Optional[str] = None
    contact_info: Optional[str] = None
    skills: Optional[List[str]] = Field(default_factory=list)
    keywords: Optional[List[str]] = Field(default_factory=list)
    confidence_score: float = 0.0
    has_attachments: bool = False
    attachment_paths: Optional[List[str]] = Field(default_factory=list)
    ocr_text: Optional[str] = None


class JobRead(BaseModel):
    id: int
    source_channel: str
    source_message_id: int
    source_url: Optional[str]
    raw_message: str
    parsed_at: datetime
    title: Optional[str]
    company: Optional[str]
    location: Optional[str]
    job_type: Optional[str]
    salary: Optional[str]
    description: Optional[str]
    requirements: Optional[str]
    email: Optional[str]
    apply_url: Optional[str]
    contact_info: Optional[str]
    skills: Optional[List[str]]
    keywords: Optional[List[str]]
    confidence_score: float
    has_attachments: bool
    attachment_paths: Optional[List[str]]
    ocr_text: Optional[str]
    status: str
    retry_count: int
    error_message: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
