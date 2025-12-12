#!/usr/bin/env python3
"""
Example script to test message parsing
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from src.telegram_ingestion.parser import MessageParser


def test_sample_messages():
    parser = MessageParser()
    
    sample_messages = [
        {
            "name": "Senior Developer Position",
            "text": """
🔥 We're Hiring! Senior Python Developer

Company: TechCorp Inc
Location: Remote (US only)
Type: Full-time
Salary: $120k - $150k/year

We're looking for an experienced Python developer to join our team.

Requirements:
- 5+ years of Python experience
- Experience with Django, Flask
- Knowledge of AWS, Docker, Kubernetes
- Strong communication skills

Apply: jobs@techcorp.com
Or visit: https://techcorp.com/careers
            """
        },
        {
            "name": "Freelance Gig",
            "text": """
Looking for a freelance JavaScript developer for a 3-month contract.

Rate: $75/hour
Skills needed: React, Node.js, MongoDB

Contact: hiring@startup.io
            """
        },
        {
            "name": "Non-Job Message",
            "text": """
Hey everyone! Just wanted to share this cool article about Python.
It's really interesting and worth reading.
Check it out: https://example.com/article
            """
        },
        {
            "name": "Remote Designer",
            "text": """
🎨 Remote UI/UX Designer Wanted

We're a fast-growing startup seeking a talented designer.

Requirements:
- Figma expert
- 3+ years experience
- Portfolio required

Location: Remote
Compensation: Competitive + equity

Email: design@company.com
            """
        },
    ]
    
    print("=" * 80)
    print("MESSAGE PARSING TEST")
    print("=" * 80)
    
    for i, msg in enumerate(sample_messages, 1):
        print(f"\n{i}. Testing: {msg['name']}")
        print("-" * 80)
        
        parsed = parser.parse_message(msg['text'])
        
        print(f"✓ Is Job Posting: {parsed['is_job_posting']}")
        print(f"✓ Confidence Score: {parsed['confidence_score']:.2f}")
        
        if parsed['is_job_posting']:
            print(f"\nExtracted Fields:")
            print(f"  Title: {parsed.get('title', 'N/A')}")
            print(f"  Company: {parsed.get('company', 'N/A')}")
            print(f"  Location: {parsed.get('location', 'N/A')}")
            print(f"  Job Type: {parsed.get('job_type', 'N/A')}")
            print(f"  Salary: {parsed.get('salary', 'N/A')}")
            print(f"  Email: {parsed.get('email', 'N/A')}")
            print(f"  Apply URL: {parsed.get('apply_url', 'N/A')}")
            print(f"  Skills: {', '.join(parsed.get('skills', []))}")
            print(f"  Keywords Matched: {', '.join(parsed.get('keywords', []))}")
        else:
            print(f"\n⚠️  Not identified as a job posting")
            print(f"  Keywords found: {', '.join(parsed.get('keywords', []))}")
    
    print("\n" + "=" * 80)


def interactive_mode():
    parser = MessageParser()
    
    print("=" * 80)
    print("INTERACTIVE MESSAGE PARSER")
    print("=" * 80)
    print("\nPaste a message and press Enter twice to parse it.")
    print("Type 'quit' to exit.\n")
    
    while True:
        lines = []
        print("Message:")
        
        while True:
            line = input()
            if line.lower() == 'quit':
                return
            if line == '':
                break
            lines.append(line)
        
        if not lines:
            continue
        
        text = '\n'.join(lines)
        
        print("\n" + "-" * 80)
        parsed = parser.parse_message(text)
        
        print(f"Is Job Posting: {parsed['is_job_posting']}")
        print(f"Confidence: {parsed['confidence_score']:.2f}")
        
        if parsed['is_job_posting']:
            print("\nExtracted:")
            for key in ['title', 'company', 'location', 'job_type', 'salary', 'email', 'apply_url']:
                if parsed.get(key):
                    print(f"  {key.title()}: {parsed[key]}")
            
            if parsed.get('skills'):
                print(f"  Skills: {', '.join(parsed['skills'])}")
        
        print("-" * 80 + "\n")


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description="Test message parser")
    parser.add_argument("--interactive", "-i", action="store_true", 
                       help="Run in interactive mode")
    
    args = parser.parse_args()
    
    if args.interactive:
        interactive_mode()
    else:
        test_sample_messages()


if __name__ == "__main__":
    main()
