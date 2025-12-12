# Telegram Job Ingestion System

A comprehensive system for ingesting job postings from Telegram channels and groups using MTProto protocol. The system monitors 60+ channels, parses messages with keyword heuristics, extracts structured fields, handles PDF attachments with OCR, and persists jobs into a normalized database schema.

## Features

- **MTProto Integration**: Uses Telethon for efficient Telegram API access
- **Multi-channel Monitoring**: Subscribe to 60+ channels/groups simultaneously
- **Intelligent Parsing**: Keyword-based heuristics to identify job postings
- **Structured Field Extraction**: Extracts title, company, location, salary, job type, skills, etc.
- **PDF Processing**: Downloads and processes PDF attachments
- **OCR Pipeline**: Extracts text from scanned PDFs using Tesseract
- **Rate Limiting**: Built-in rate limiting to avoid Telegram bans
- **Resume on Failure**: Checkpoint system to resume from last processed message
- **Retry Logic**: Automatic retry with exponential backoff
- **Comprehensive Logging**: Detailed logging for monitoring and debugging
- **Database Persistence**: SQLAlchemy-based persistence with SQLite/PostgreSQL support

## Architecture

```
src/telegram_ingestion/
├── client.py          # Main Telegram client and orchestration
├── parser.py          # Message parsing and keyword extraction
├── pdf_handler.py     # PDF download and OCR processing
├── persistence.py     # Database operations
├── models.py          # Data models and schema
├── config.py          # Configuration management
└── main.py            # Entry point

config/
├── channels.yaml      # Channel list and settings
└── keywords.yaml      # Keyword heuristics and patterns

tests/
├── test_parser.py
├── test_pdf_handler.py
├── test_persistence.py
└── test_integration.py
```

## Installation

### Prerequisites

- Python 3.9+
- Tesseract OCR (for PDF text extraction)
- Poppler (for PDF to image conversion)

### Install Tesseract and Poppler

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr poppler-utils
```

**macOS:**
```bash
brew install tesseract poppler
```

**Windows:**
Download and install:
- Tesseract: https://github.com/UB-Mannheim/tesseract/wiki
- Poppler: http://blog.alivate.com.au/poppler-windows/

### Install Python Dependencies

```bash
pip install -r requirements.txt
```

## Configuration

### 1. Get Telegram API Credentials

1. Go to https://my.telegram.org
2. Log in with your phone number
3. Go to "API development tools"
4. Create a new application
5. Note your `api_id` and `api_hash`

### 2. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
TELEGRAM_API_ID=your_api_id_here
TELEGRAM_API_HASH=your_api_hash_here
TELEGRAM_SESSION_NAME=telegram_ingestion

DATABASE_URL=sqlite+aiosqlite:///./telegram_jobs.db

LOG_LEVEL=INFO

RATE_LIMIT_MESSAGES_PER_SECOND=1
RATE_LIMIT_DOWNLOAD_DELAY=2

OCR_ENABLED=true
TESSERACT_CMD=/usr/bin/tesseract

MAX_RETRIES=3
RETRY_DELAY=5
```

### 3. Configure Channels

Edit `config/channels.yaml` to add your target channels:

```yaml
channels:
  - "@techjobs"
  - "@remoteworking"
  - "@developerjobs"
  # Add more channels (up to 60+)
  # Can use @username or numeric ID (-1001234567890)

settings:
  poll_interval: 60
  messages_per_poll: 100
  max_messages_per_second: 1
  download_delay_seconds: 2
  max_retries: 3
  retry_delay: 5
  resume_enabled: true
  message_age_limit_days: 30
```

### 4. Configure Keywords (Optional)

Customize keyword heuristics in `config/keywords.yaml`:

```yaml
job_keywords:
  primary:
    - "hiring"
    - "job opening"
    - "looking for"
  
  job_types:
    - "full-time"
    - "remote"
    - "contract"
  
  titles:
    - "developer"
    - "engineer"
    - "designer"
```

## Usage

### First-time Setup

On first run, you'll need to authenticate with Telegram:

```bash
python -m src.telegram_ingestion.main once
```

You'll receive a code via Telegram. Enter it when prompted.

### Running Modes

#### 1. Continuous Polling (Recommended)
Polls channels at regular intervals:
```bash
python -m src.telegram_ingestion.main poll
```

#### 2. Live Mode
Real-time event listener for new messages:
```bash
python -m src.telegram_ingestion.main live
```

#### 3. Single Poll
Run once and exit:
```bash
python -m src.telegram_ingestion.main once
```

### Running as a Service

Create a systemd service file `/etc/systemd/system/telegram-ingestion.service`:

```ini
[Unit]
Description=Telegram Job Ingestion Service
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/path/to/project
Environment="PYTHONUNBUFFERED=1"
ExecStart=/usr/bin/python3 -m src.telegram_ingestion.main poll
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable telegram-ingestion
sudo systemctl start telegram-ingestion
sudo systemctl status telegram-ingestion
```

## Database Schema

### Jobs Table

```sql
CREATE TABLE jobs (
    id INTEGER PRIMARY KEY,
    source_channel VARCHAR(255) NOT NULL,
    source_message_id INTEGER NOT NULL,
    source_url VARCHAR(512),
    raw_message TEXT NOT NULL,
    parsed_at DATETIME,
    
    -- Extracted fields
    title VARCHAR(512),
    company VARCHAR(255),
    location VARCHAR(255),
    job_type VARCHAR(50),
    salary VARCHAR(255),
    description TEXT,
    requirements TEXT,
    
    -- Contact info
    email VARCHAR(255),
    apply_url VARCHAR(512),
    contact_info TEXT,
    
    -- Metadata
    skills JSON,
    keywords JSON,
    confidence_score FLOAT,
    
    -- Attachments
    has_attachments BOOLEAN,
    attachment_paths JSON,
    ocr_text TEXT,
    
    -- Status
    status VARCHAR(50),
    retry_count INTEGER,
    error_message TEXT,
    
    created_at DATETIME,
    updated_at DATETIME
);
```

## Testing

Run the test suite:

```bash
pytest tests/ -v
```

Run with coverage:

```bash
pytest tests/ --cov=src.telegram_ingestion --cov-report=html
```

### Test Structure

- `test_parser.py`: Message parsing and field extraction
- `test_pdf_handler.py`: PDF download and OCR functionality
- `test_persistence.py`: Database operations
- `test_integration.py`: End-to-end integration tests

## Rate Limiting

The system implements several rate limiting mechanisms to avoid Telegram bans:

1. **Message Processing**: Configurable delay between processing messages
2. **Download Delay**: Delay between downloading attachments
3. **Poll Interval**: Time between polling cycles
4. **Retry Backoff**: Exponential backoff on failures

### Recommended Settings

For avoiding bans:
- `rate_limit_messages_per_second`: 1
- `rate_limit_download_delay`: 2-5
- `poll_interval`: 60-300

## Monitoring and Logs

Logs are written to:
- Console output (stdout)
- `logs/telegram_ingestion.log`

Log levels: DEBUG, INFO, WARNING, ERROR, CRITICAL

Set log level in `.env`:
```env
LOG_LEVEL=INFO
```

## Troubleshooting

### Authentication Issues

If you get authentication errors:
1. Delete the session file: `rm telegram_ingestion.session*`
2. Run again and re-authenticate

### Rate Limiting/Flood Errors

If you get FloodWaitError:
1. Increase delays in `config/channels.yaml`
2. Reduce `messages_per_poll`
3. Wait for the specified time before resuming

### OCR Not Working

1. Verify Tesseract installation: `tesseract --version`
2. Check `TESSERACT_CMD` path in `.env`
3. Install language packs if needed: `sudo apt-get install tesseract-ocr-eng`

### Database Locked

If using SQLite with multiple processes:
1. Use PostgreSQL for production
2. Update `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL=postgresql+asyncpg://user:pass@localhost/telegram_jobs
   ```

## Production Deployment

### Recommended Setup

1. **Database**: Use PostgreSQL instead of SQLite
2. **Process Manager**: Use systemd, supervisor, or Docker
3. **Monitoring**: Set up log aggregation (ELK, Loki, etc.)
4. **Backups**: Regular database backups
5. **Alerting**: Monitor for errors and rate limit warnings

### Docker Deployment

```dockerfile
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "-m", "src.telegram_ingestion.main", "poll"]
```

Build and run:
```bash
docker build -t telegram-ingestion .
docker run -d --env-file .env -v $(pwd)/data:/app/data telegram-ingestion
```

## API Integration

Access ingested jobs programmatically:

```python
from src.telegram_ingestion.persistence import Database

async def get_recent_jobs():
    db = Database()
    await db.init_db()
    
    jobs = await db.get_jobs_by_channel("@techjobs", limit=10)
    
    for job in jobs:
        print(f"{job.title} at {job.company}")
        print(f"Confidence: {job.confidence_score}")
    
    await db.close()
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/yourusername/telegram-ingestion/issues)
- Documentation: See `/docs` directory
- Email: support@example.com

## Changelog

### v1.0.0 (2024-01-XX)
- Initial release
- MTProto integration with Telethon
- Keyword-based message parsing
- PDF download and OCR processing
- SQLAlchemy persistence layer
- Comprehensive test coverage
- Rate limiting and retry logic
- Checkpoint/resume functionality
