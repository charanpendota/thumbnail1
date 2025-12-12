import pytest
from src.telegram_ingestion.parser import MessageParser


class TestMessageParser:
    @pytest.fixture
    def parser(self):
        return MessageParser()
    
    def test_is_job_posting_positive(self, parser, sample_job_message):
        is_job, confidence, keywords = parser.is_job_posting(sample_job_message)
        
        assert is_job is True
        assert confidence > 0.3
        assert len(keywords) >= 2
        assert any("hiring" in kw.lower() for kw in keywords)
    
    def test_is_job_posting_negative(self, parser, sample_non_job_message):
        is_job, confidence, keywords = parser.is_job_posting(sample_non_job_message)
        
        assert is_job is False
    
    def test_extract_email(self, parser, sample_job_message):
        email = parser.extract_email(sample_job_message)
        
        assert email == "jobs@techcorp.com"
    
    def test_extract_email_none(self, parser, sample_non_job_message):
        email = parser.extract_email("No email in this text")
        
        assert email is None
    
    def test_extract_urls(self, parser, sample_job_message):
        urls = parser.extract_urls(sample_job_message)
        
        assert len(urls) > 0
        assert any("techcorp.com" in url for url in urls)
    
    def test_extract_salary(self, parser, sample_job_message):
        salary = parser.extract_salary(sample_job_message)
        
        assert salary is not None
        assert "120k" in salary or "150k" in salary or "$" in salary
    
    def test_extract_location(self, parser, sample_job_message):
        location = parser.extract_location(sample_job_message)
        
        assert location is not None
        assert "remote" in location.lower() or "us" in location.lower()
    
    def test_extract_company(self, parser, sample_job_message):
        company = parser.extract_company(sample_job_message)
        
        assert company is not None
        assert "techcorp" in company.lower()
    
    def test_extract_job_type(self, parser, sample_job_message):
        job_type = parser.extract_job_type(sample_job_message)
        
        assert job_type is not None
        assert job_type in ["full_time", "remote"]
    
    def test_extract_title(self, parser, sample_job_message):
        title = parser.extract_title(sample_job_message)
        
        assert title is not None
        assert "python" in title.lower() or "developer" in title.lower()
    
    def test_extract_skills(self, parser, sample_job_message):
        skills = parser.extract_skills(sample_job_message)
        
        assert len(skills) > 0
        assert "python" in [s.lower() for s in skills]
    
    def test_parse_message_complete(self, parser, sample_job_message):
        parsed = parser.parse_message(sample_job_message)
        
        assert parsed["is_job_posting"] is True
        assert parsed["confidence_score"] > 0.3
        assert parsed["email"] is not None
        assert parsed["title"] is not None
        assert parsed["company"] is not None
        assert parsed["location"] is not None
        assert parsed["salary"] is not None
        assert len(parsed["skills"]) > 0
        assert len(parsed["keywords"]) >= 2
    
    def test_parse_message_with_attachment_bonus(self, parser, sample_job_with_attachment):
        parsed_without = parser.parse_message(sample_job_with_attachment, has_attachments=False)
        parsed_with = parser.parse_message(sample_job_with_attachment, has_attachments=True)
        
        assert parsed_with["confidence_score"] >= parsed_without["confidence_score"]
    
    def test_various_salary_formats(self, parser):
        test_cases = [
            ("Salary: $100,000/year", True),
            ("Pay: 50k-70k USD", True),
            ("Compensation: 100000 EUR", True),
            ("$50/hour", True),
            ("No salary mentioned", False),
        ]
        
        for text, should_find in test_cases:
            salary = parser.extract_salary(text)
            if should_find:
                assert salary is not None
            else:
                assert salary is None
    
    def test_location_patterns(self, parser):
        test_cases = [
            ("Location: New York, NY", "New York"),
            ("Based in San Francisco", "San Francisco"),
            ("Office in London", "London"),
            ("Remote from anywhere", "Remote"),
            ("100% remote work", "Remote"),
        ]
        
        for text, expected in test_cases:
            location = parser.extract_location(text)
            assert location is not None
            assert expected.lower() in location.lower()
    
    def test_job_type_detection(self, parser):
        test_cases = [
            ("Full-time position", "full_time"),
            ("Part time work", "part_time"),
            ("Contract role", "contract"),
            ("Freelance opportunity", "freelance"),
            ("Remote work", "remote"),
            ("Hybrid model", "hybrid"),
            ("Internship program", "internship"),
        ]
        
        for text, expected_type in test_cases:
            job_type = parser.extract_job_type(text)
            assert job_type == expected_type
