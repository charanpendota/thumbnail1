#!/usr/bin/env python3
"""
Example script to query and display ingested jobs
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from src.telegram_ingestion.persistence import Database


async def display_recent_jobs(channel: str = None, limit: int = 10):
    db = Database()
    await db.init_db()
    
    try:
        if channel:
            print(f"\n📊 Recent jobs from {channel}:\n")
            jobs = await db.get_jobs_by_channel(channel, limit=limit)
        else:
            print(f"\n📊 Recent jobs (all channels):\n")
            async with db.async_session() as session:
                from sqlalchemy import select
                from src.telegram_ingestion.models import Job
                result = await session.execute(
                    select(Job).order_by(Job.created_at.desc()).limit(limit)
                )
                jobs = result.scalars().all()
        
        if not jobs:
            print("No jobs found.")
            return
        
        for i, job in enumerate(jobs, 1):
            print(f"{i}. {job.title or 'Untitled'}")
            if job.company:
                print(f"   Company: {job.company}")
            if job.location:
                print(f"   Location: {job.location}")
            if job.job_type:
                print(f"   Type: {job.job_type}")
            if job.salary:
                print(f"   Salary: {job.salary}")
            if job.email:
                print(f"   Contact: {job.email}")
            if job.apply_url:
                print(f"   Apply: {job.apply_url}")
            print(f"   Confidence: {job.confidence_score:.2f}")
            print(f"   Skills: {', '.join(job.skills or [])}")
            print(f"   Source: {job.source_channel} (msg #{job.source_message_id})")
            print(f"   Created: {job.created_at}")
            print()
    
    finally:
        await db.close()


async def display_statistics():
    db = Database()
    await db.init_db()
    
    try:
        async with db.async_session() as session:
            from sqlalchemy import select, func
            from src.telegram_ingestion.models import Job
            
            total = await session.execute(select(func.count(Job.id)))
            total_count = total.scalar()
            
            by_channel = await session.execute(
                select(Job.source_channel, func.count(Job.id))
                .group_by(Job.source_channel)
            )
            
            print("\n📈 Statistics:\n")
            print(f"Total jobs: {total_count}")
            print(f"\nJobs by channel:")
            
            for channel, count in by_channel:
                print(f"  {channel}: {count}")
            
            avg_confidence = await session.execute(
                select(func.avg(Job.confidence_score))
            )
            avg = avg_confidence.scalar()
            print(f"\nAverage confidence score: {avg:.2f}" if avg else "\nNo confidence data")
            
            with_attachments = await session.execute(
                select(func.count(Job.id)).where(Job.has_attachments == True)
            )
            attachment_count = with_attachments.scalar()
            print(f"Jobs with attachments: {attachment_count}")
    
    finally:
        await db.close()


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description="Query ingested Telegram jobs")
    parser.add_argument("--channel", "-c", help="Filter by channel")
    parser.add_argument("--limit", "-l", type=int, default=10, help="Number of jobs to display")
    parser.add_argument("--stats", "-s", action="store_true", help="Show statistics")
    
    args = parser.parse_args()
    
    if args.stats:
        asyncio.run(display_statistics())
    else:
        asyncio.run(display_recent_jobs(args.channel, args.limit))


if __name__ == "__main__":
    main()
