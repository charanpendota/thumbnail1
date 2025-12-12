import pytest
import asyncio
from pathlib import Path
import tempfile
import shutil


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def temp_dir():
    temp_path = Path(tempfile.mkdtemp())
    yield temp_path
    shutil.rmtree(temp_path)


@pytest.fixture
def sample_job_message():
    return """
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


@pytest.fixture
def sample_non_job_message():
    return """
    Hey everyone! Just wanted to share this cool article about Python.
    Check it out: https://example.com/article
    """


@pytest.fixture
def sample_job_with_attachment():
    return """
    Senior DevOps Engineer position available!
    
    See attached PDF for full details.
    Apply to: careers@example.com
    """
