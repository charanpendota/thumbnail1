import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { JobRepository, CreateJobData } from './job.repository';
import { SourceRepository } from './source.repository';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:51214/template1';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const jobRepo = new JobRepository(prisma);
const sourceRepo = new SourceRepository(prisma);

let testSourceId: string;

beforeAll(async () => {
  const source = await sourceRepo.create({
    name: 'Test Source ' + Date.now(),
    url: 'https://test.com',
  });
  testSourceId = source.id;
});

afterAll(async () => {
  await prisma.job.deleteMany({ where: { sourceId: testSourceId } });
  await prisma.source.delete({ where: { id: testSourceId } });
  await prisma.$disconnect();
});

describe('JobRepository', () => {
  describe('create', () => {
    it('should create a job', async () => {
      const jobData: CreateJobData = {
        title: 'Software Engineer',
        company: 'Tech Corp',
        location: 'San Francisco',
        description: 'Job description',
        sourceId: testSourceId,
        skills: ['JavaScript', 'TypeScript'],
        benefits: ['Health Insurance'],
      };

      const job = await jobRepo.create(jobData);

      expect(job.id).toBeDefined();
      expect(job.title).toBe('Software Engineer');
      expect(job.company).toBe('Tech Corp');
      expect(job.location).toBe('San Francisco');
      expect(job.skills).toEqual(['JavaScript', 'TypeScript']);
      expect(job.benefits).toEqual(['Health Insurance']);
      expect(job.sourceId).toBe(testSourceId);
      expect(job.createdAt).toBeInstanceOf(Date);
      expect(job.updatedAt).toBeInstanceOf(Date);

      await prisma.job.delete({ where: { id: job.id } });
    });

    it('should create a job with minimal data', async () => {
      const jobData: CreateJobData = {
        title: 'Developer',
        company: 'Company',
        sourceId: testSourceId,
      };

      const job = await jobRepo.create(jobData);

      expect(job.id).toBeDefined();
      expect(job.title).toBe('Developer');
      expect(job.company).toBe('Company');
      expect(job.skills).toEqual([]);
      expect(job.benefits).toEqual([]);

      await prisma.job.delete({ where: { id: job.id } });
    });
  });

  describe('findById', () => {
    it('should find a job by id', async () => {
      const created = await jobRepo.create({
        title: 'Test Job',
        company: 'Test Company',
        sourceId: testSourceId,
      });

      const found = await jobRepo.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.title).toBe('Test Job');

      await prisma.job.delete({ where: { id: created.id } });
    });

    it('should return null for non-existent id', async () => {
      const found = await jobRepo.findById('00000000-0000-0000-0000-000000000000');

      expect(found).toBeNull();
    });
  });

  describe('findByExternalId', () => {
    it('should find a job by external id', async () => {
      const created = await jobRepo.create({
        externalId: 'ext-test-123',
        title: 'Test Job',
        company: 'Test Company',
        sourceId: testSourceId,
      });

      const found = await jobRepo.findByExternalId(testSourceId, 'ext-test-123');

      expect(found).not.toBeNull();
      expect(found?.externalId).toBe('ext-test-123');

      await prisma.job.delete({ where: { id: created.id } });
    });

    it('should return null for non-existent external id', async () => {
      const found = await jobRepo.findByExternalId(testSourceId, 'non-existent');

      expect(found).toBeNull();
    });
  });

  describe('upsert', () => {
    it('should create a new job if it does not exist', async () => {
      const jobData: CreateJobData = {
        externalId: 'upsert-test-1',
        title: 'Upsert Job',
        company: 'Upsert Company',
        sourceId: testSourceId,
      };

      const job = await jobRepo.upsert(jobData);

      expect(job.id).toBeDefined();
      expect(job.externalId).toBe('upsert-test-1');
      expect(job.title).toBe('Upsert Job');

      await prisma.job.delete({ where: { id: job.id } });
    });

    it('should update an existing job', async () => {
      const created = await jobRepo.create({
        externalId: 'upsert-test-2',
        title: 'Original Title',
        company: 'Original Company',
        sourceId: testSourceId,
      });

      const updated = await jobRepo.upsert({
        externalId: 'upsert-test-2',
        title: 'Updated Title',
        company: 'Updated Company',
        sourceId: testSourceId,
      });

      expect(updated.id).toBe(created.id);
      expect(updated.title).toBe('Updated Title');
      expect(updated.company).toBe('Updated Company');

      await prisma.job.delete({ where: { id: updated.id } });
    });

    it('should create without external id', async () => {
      const jobData: CreateJobData = {
        title: 'No External ID',
        company: 'Company',
        sourceId: testSourceId,
      };

      const job = await jobRepo.upsert(jobData);

      expect(job.id).toBeDefined();
      expect(job.externalId).toBeNull();

      await prisma.job.delete({ where: { id: job.id } });
    });
  });

  describe('createMany', () => {
    it('should create multiple jobs', async () => {
      const jobs: CreateJobData[] = [
        { title: 'Job 1', company: 'Company 1', sourceId: testSourceId },
        { title: 'Job 2', company: 'Company 2', sourceId: testSourceId },
        { title: 'Job 3', company: 'Company 3', sourceId: testSourceId },
      ];

      const count = await jobRepo.createMany(jobs);

      expect(count).toBe(3);

      await prisma.job.deleteMany({
        where: {
          title: { in: ['Job 1', 'Job 2', 'Job 3'] },
          sourceId: testSourceId,
        },
      });
    });

    it('should skip duplicates', async () => {
      const job = await jobRepo.create({
        externalId: 'duplicate-test',
        title: 'Duplicate Job',
        company: 'Company',
        sourceId: testSourceId,
      });

      const jobs: CreateJobData[] = [
        {
          externalId: 'duplicate-test',
          title: 'Duplicate Job',
          company: 'Company',
          sourceId: testSourceId,
        },
        { title: 'New Job', company: 'Company', sourceId: testSourceId },
      ];

      const count = await jobRepo.createMany(jobs);

      expect(count).toBe(1);

      await prisma.job.deleteMany({
        where: {
          OR: [{ id: job.id }, { title: 'New Job' }],
          sourceId: testSourceId,
        },
      });
    });
  });

  describe('list', () => {
    it('should list all jobs', async () => {
      const job1 = await jobRepo.create({
        title: 'List Job 1',
        company: 'Company',
        sourceId: testSourceId,
      });
      const job2 = await jobRepo.create({
        title: 'List Job 2',
        company: 'Company',
        sourceId: testSourceId,
      });

      const jobs = await jobRepo.list({ sourceId: testSourceId });

      expect(jobs.length).toBeGreaterThanOrEqual(2);

      await prisma.job.deleteMany({
        where: { id: { in: [job1.id, job2.id] } },
      });
    });

    it('should respect limit and offset', async () => {
      const jobs = await jobRepo.list({ sourceId: testSourceId, limit: 1, offset: 0 });

      expect(jobs.length).toBeLessThanOrEqual(1);
    });
  });

  describe('count', () => {
    it('should count jobs', async () => {
      const job = await jobRepo.create({
        title: 'Count Job',
        company: 'Company',
        sourceId: testSourceId,
      });

      const count = await jobRepo.count(testSourceId);

      expect(count).toBeGreaterThanOrEqual(1);

      await prisma.job.delete({ where: { id: job.id } });
    });
  });

  describe('delete', () => {
    it('should delete a job', async () => {
      const created = await jobRepo.create({
        title: 'Delete Job',
        company: 'Company',
        sourceId: testSourceId,
      });

      const deleted = await jobRepo.delete(created.id);

      expect(deleted.id).toBe(created.id);

      const found = await jobRepo.findById(created.id);
      expect(found).toBeNull();
    });
  });
});
