# Quick Start Guide

Get up and running with Telegram Job Ingestion in 5 minutes.

## Step 1: Install Dependencies

```bash
# Install system dependencies (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install tesseract-ocr poppler-utils

# Install Python dependencies
pip install -r requirements.txt
```

## Step 2: Get Telegram Credentials

1. Visit https://my.telegram.org
2. Login with your phone number
3. Go to "API development tools"
4. Create an application
5. Save your `api_id` and `api_hash`

## Step 3: Configure

```bash
# Copy example config
cp .env.example .env

# Edit .env and add your credentials
nano .env
```

Minimum required settings:
```env
TELEGRAM_API_ID=your_api_id
TELEGRAM_API_HASH=your_api_hash
```

## Step 4: Add Channels

Edit `config/channels.yaml`:

```yaml
channels:
  - "@your_first_channel"
  - "@your_second_channel"
```

## Step 5: Run

```bash
# First run - authenticate
python -m src.telegram_ingestion.main once

# Continuous monitoring
python -m src.telegram_ingestion.main poll
```

## Step 6: Check Results

```bash
# View database
sqlite3 telegram_jobs.db "SELECT title, company, location FROM jobs LIMIT 10;"

# Check logs
tail -f logs/telegram_ingestion.log
```

## Example: Query Jobs Programmatically

```python
import asyncio
from src.telegram_ingestion.persistence import Database

async def main():
    db = Database()
    await db.init_db()
    
    jobs = await db.get_jobs_by_channel("@techjobs", limit=5)
    
    for job in jobs:
        print(f"Title: {job.title}")
        print(f"Company: {job.company}")
        print(f"Confidence: {job.confidence_score:.2f}")
        print("---")
    
    await db.close()

asyncio.run(main())
```

## Troubleshooting

### "No module named 'telethon'"
```bash
pip install -r requirements.txt
```

### "Tesseract not found"
```bash
# Ubuntu
sudo apt-get install tesseract-ocr

# Check installation
tesseract --version
```

### "Can't access channel"
- Make sure you're a member of the channel
- For private channels, use numeric ID instead of @username
- Check your Telegram account has proper permissions

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize keyword patterns in `config/keywords.yaml`
- Set up as a systemd service for production use
- Configure PostgreSQL for better performance
