import re
from typing import List, Dict, Tuple, Optional
from .config import config


class MessageParser:
    def __init__(self):
        self.job_keywords = config.job_keywords
        self.extraction_patterns = config.extraction_patterns
        self.scoring_weights = config.scoring_weights
        self.min_matches = config.min_keyword_matches
    
    def is_job_posting(self, text: str) -> Tuple[bool, float, List[str]]:
        text_lower = text.lower()
        matched_keywords = []
        score = 0
        
        primary_keywords = self.job_keywords.get("primary", [])
        for keyword in primary_keywords:
            if keyword.lower() in text_lower:
                matched_keywords.append(keyword)
                score += self.scoring_weights.get("primary_keyword", 3)
        
        job_types = self.job_keywords.get("job_types", [])
        for job_type in job_types:
            if job_type.lower() in text_lower:
                matched_keywords.append(job_type)
                score += self.scoring_weights.get("job_type", 2)
        
        titles = self.job_keywords.get("titles", [])
        for title in titles:
            if title.lower() in text_lower:
                matched_keywords.append(title)
                score += self.scoring_weights.get("title", 2)
        
        skills = self.job_keywords.get("skills", [])
        for skill in skills:
            if skill.lower() in text_lower:
                matched_keywords.append(skill)
                score += self.scoring_weights.get("skill", 1)
        
        is_job = len(matched_keywords) >= self.min_matches
        confidence = min(score / 10.0, 1.0)
        
        return is_job, confidence, matched_keywords
    
    def extract_email(self, text: str) -> Optional[str]:
        email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        matches = re.findall(email_pattern, text)
        return matches[0] if matches else None
    
    def extract_urls(self, text: str) -> List[str]:
        url_pattern = r'https?://[^\s]+'
        return re.findall(url_pattern, text)
    
    def extract_salary(self, text: str) -> Optional[str]:
        salary_patterns = [
            r'\$[\d,]+(?:k)?(?:\s*-\s*\$?[\d,]+k?)?(?:/year|/yr|/month|/mo|/hour|/hr)?',
            r'[\d,]+\s*(?:USD|EUR|GBP)(?:\s*-\s*[\d,]+\s*(?:USD|EUR|GBP))?',
            r'salary:\s*([^\n]+)',
            r'compensation:\s*([^\n]+)',
            r'pay:\s*([^\n]+)',
        ]
        
        for pattern in salary_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(0).strip()
        
        return None
    
    def extract_location(self, text: str) -> Optional[str]:
        if re.search(r'\bremote\b', text, re.IGNORECASE):
            return "Remote"
        
        location_patterns = [
            r'location:\s*([^\n]+)',
            r'based in\s+([^\n,\.]+)',
            r'office in\s+([^\n,\.]+)',
        ]
        
        for pattern in location_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1).strip()
        
        return None
    
    def extract_company(self, text: str) -> Optional[str]:
        company_patterns = [
            r'company:\s*([^\n]+)',
            r'organization:\s*([^\n]+)',
            r'(?:at|@)\s+([A-Z][A-Za-z0-9\s&]+?)(?:\s+is\s+|\s+hiring|\s+looking)',
        ]
        
        for pattern in company_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                company = match.group(1).strip()
                if len(company) > 3 and len(company) < 100:
                    return company
        
        return None
    
    def extract_job_type(self, text: str) -> Optional[str]:
        text_lower = text.lower()
        
        type_keywords = {
            "full_time": ["full-time", "full time", "fulltime"],
            "part_time": ["part-time", "part time", "parttime"],
            "contract": ["contract", "contractor"],
            "freelance": ["freelance", "freelancer"],
            "remote": ["remote", "work from home", "wfh"],
            "hybrid": ["hybrid"],
            "internship": ["internship", "intern"],
            "temporary": ["temporary", "temp"],
        }
        
        for job_type, keywords in type_keywords.items():
            for keyword in keywords:
                if keyword in text_lower:
                    return job_type
        
        return None
    
    def extract_title(self, text: str) -> Optional[str]:
        title_patterns = [
            r'(?:position|role|job):\s*([^\n]+)',
            r'(?:hiring|seeking|looking for)(?:\s+an?)?:\s*([^\n]+)',
            r'(?:hiring|seeking|looking for)\s+(?:an?\s+)?([A-Z][A-Za-z\s]+(?:Developer|Engineer|Designer|Manager|Analyst|Architect))',
        ]
        
        for pattern in title_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                title = match.group(1).strip()
                if len(title) > 3 and len(title) < 200:
                    return title
        
        job_titles = self.job_keywords.get("titles", [])
        for title in job_titles:
            pattern = f"(?:senior|junior|lead|staff)?\s*{title}s?"
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(0).strip()
        
        return None
    
    def extract_skills(self, text: str) -> List[str]:
        text_lower = text.lower()
        skills_found = []
        
        all_skills = self.job_keywords.get("skills", [])
        for skill in all_skills:
            if skill.lower() in text_lower:
                skills_found.append(skill)
        
        return skills_found
    
    def parse_message(self, text: str, has_attachments: bool = False) -> Dict:
        is_job, confidence, keywords = self.is_job_posting(text)
        
        if has_attachments:
            confidence += self.scoring_weights.get("has_attachment", 1) / 10.0
            confidence = min(confidence, 1.0)
        
        email = self.extract_email(text)
        if email:
            confidence += self.scoring_weights.get("has_email", 2) / 10.0
            confidence = min(confidence, 1.0)
        
        urls = self.extract_urls(text)
        if urls:
            confidence += self.scoring_weights.get("has_url", 1) / 10.0
            confidence = min(confidence, 1.0)
        
        parsed_data = {
            "is_job_posting": is_job,
            "confidence_score": confidence,
            "keywords": keywords,
            "title": self.extract_title(text),
            "company": self.extract_company(text),
            "location": self.extract_location(text),
            "job_type": self.extract_job_type(text),
            "salary": self.extract_salary(text),
            "email": email,
            "apply_url": urls[0] if urls else None,
            "skills": self.extract_skills(text),
            "description": text[:1000] if len(text) > 1000 else text,
        }
        
        return parsed_data
