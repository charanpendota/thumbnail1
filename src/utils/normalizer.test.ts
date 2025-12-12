import { JobNormalizer, normalizeJob, normalizeJobs } from './normalizer';
import { RawJobPayload } from '../types/job.types';

describe('JobNormalizer', () => {
  const mockSourceId = '123e4567-e89b-12d3-a456-426614174000';

  describe('normalize', () => {
    it('should normalize a complete raw payload', () => {
      const rawPayload: RawJobPayload = {
        externalId: 'ext-123',
        title: 'Software Engineer',
        company: 'Tech Corp',
        location: 'San Francisco, CA',
        description: 'We are looking for a software engineer...',
        salary: '$100k - $150k',
        employmentType: 'full-time',
        experienceLevel: 'mid',
        skills: ['JavaScript', 'TypeScript', 'React'],
        benefits: ['Health Insurance', '401k'],
        applicationUrl: 'https://example.com/apply',
        postedAt: '2024-01-01T00:00:00Z',
        expiresAt: '2024-02-01T00:00:00Z',
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.id).toBeDefined();
      expect(normalized.externalId).toBe('ext-123');
      expect(normalized.title).toBe('Software Engineer');
      expect(normalized.company).toBe('Tech Corp');
      expect(normalized.location).toBe('San Francisco, CA');
      expect(normalized.description).toBe('We are looking for a software engineer...');
      expect(normalized.salary).toBe('$100k - $150k');
      expect(normalized.employmentType).toBe('full-time');
      expect(normalized.experienceLevel).toBe('mid');
      expect(normalized.skills).toEqual(['JavaScript', 'TypeScript', 'React']);
      expect(normalized.benefits).toEqual(['Health Insurance', '401k']);
      expect(normalized.applicationUrl).toBe('https://example.com/apply');
      expect(normalized.postedAt).toBeInstanceOf(Date);
      expect(normalized.expiresAt).toBeInstanceOf(Date);
      expect(normalized.sourceId).toBe(mockSourceId);
      expect(normalized.rawPayload).toEqual(rawPayload);
      expect(normalized.createdAt).toBeInstanceOf(Date);
      expect(normalized.updatedAt).toBeInstanceOf(Date);
    });

    it('should use defaults for missing fields', () => {
      const rawPayload: RawJobPayload = {};

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.id).toBeDefined();
      expect(normalized.title).toBe('Untitled Position');
      expect(normalized.company).toBe('Unknown Company');
      expect(normalized.skills).toEqual([]);
      expect(normalized.benefits).toEqual([]);
      expect(normalized.sourceId).toBe(mockSourceId);
    });

    it('should handle null values', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        location: undefined,
        description: undefined,
        salary: undefined,
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.location).toBeNull();
      expect(normalized.description).toBeNull();
      expect(normalized.salary).toBeNull();
    });

    it('should parse date strings correctly', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        postedAt: '2024-01-15T10:30:00Z',
        expiresAt: new Date('2024-02-15'),
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.postedAt).toBeInstanceOf(Date);
      expect(normalized.postedAt?.toISOString()).toBe('2024-01-15T10:30:00.000Z');
      expect(normalized.expiresAt).toBeInstanceOf(Date);
    });

    it('should handle invalid date strings', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        postedAt: 'invalid-date',
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.postedAt).toBeNull();
    });

    it('should generate unique IDs', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
      };

      const normalized1 = JobNormalizer.normalize(rawPayload, mockSourceId);
      const normalized2 = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized1.id).not.toBe(normalized2.id);
    });

    it('should preserve raw payload', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        customField: 'custom value',
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.rawPayload).toEqual(rawPayload);
      expect(normalized.rawPayload.customField).toBe('custom value');
    });

    it('should handle empty application URL', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        applicationUrl: '',
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.applicationUrl).toBe('');
    });
  });

  describe('normalizeBatch', () => {
    it('should normalize multiple payloads', () => {
      const rawPayloads: RawJobPayload[] = [
        { title: 'Engineer', company: 'Company A' },
        { title: 'Designer', company: 'Company B' },
        { title: 'Manager', company: 'Company C' },
      ];

      const normalized = JobNormalizer.normalizeBatch(rawPayloads, mockSourceId);

      expect(normalized).toHaveLength(3);
      expect(normalized[0].title).toBe('Engineer');
      expect(normalized[1].title).toBe('Designer');
      expect(normalized[2].title).toBe('Manager');
      expect(normalized[0].sourceId).toBe(mockSourceId);
      expect(normalized[1].sourceId).toBe(mockSourceId);
      expect(normalized[2].sourceId).toBe(mockSourceId);
    });

    it('should handle empty array', () => {
      const normalized = JobNormalizer.normalizeBatch([], mockSourceId);

      expect(normalized).toHaveLength(0);
    });
  });

  describe('helper functions', () => {
    it('normalizeJob should work', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
      };

      const normalized = normalizeJob(rawPayload, mockSourceId);

      expect(normalized.title).toBe('Developer');
      expect(normalized.company).toBe('Company');
    });

    it('normalizeJobs should work', () => {
      const rawPayloads: RawJobPayload[] = [
        { title: 'Engineer', company: 'Company A' },
        { title: 'Designer', company: 'Company B' },
      ];

      const normalized = normalizeJobs(rawPayloads, mockSourceId);

      expect(normalized).toHaveLength(2);
    });
  });

  describe('validation', () => {
    it('should validate UUID format for sourceId', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
      };

      expect(() => {
        JobNormalizer.normalize(rawPayload, 'invalid-uuid');
      }).toThrow();
    });

    it('should allow valid URL for applicationUrl', () => {
      const rawPayload: RawJobPayload = {
        title: 'Developer',
        company: 'Company',
        applicationUrl: 'https://example.com/job',
      };

      const normalized = JobNormalizer.normalize(rawPayload, mockSourceId);

      expect(normalized.applicationUrl).toBe('https://example.com/job');
    });
  });
});
