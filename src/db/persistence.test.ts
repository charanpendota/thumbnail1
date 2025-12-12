import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PersistenceHelper } from './persistence';
import { normalizeJob } from '../utils/normalizer';
import { NormalizedJob, RawJobPayload } from '../types/job.types';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:51214/template1';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
let persistence: PersistenceHelper;
let testSourceId: string;

beforeAll(async () => {
  persistence = new PersistenceHelper();
  const source = await persistence.sources.create({
    name: 'Persistence Test Source ' + Date.now(),
  });
  testSourceId = source.id;
});

afterAll(async () => {
  await prisma.job.deleteMany({ where: { sourceId: testSourceId } });
  await prisma.ingestionLog.deleteMany({ where: { sourceId: testSourceId } });
  await prisma.source.delete({ where: { id: testSourceId } });
  await prisma.$disconnect();
});

describe('PersistenceHelper', () => {
  describe('saveNormalizedJobs', () => {
    it('should save normalized jobs', async () => {
      const rawPayload: RawJobPayload = {
        title: 'Test Job',
        company: 'Test Company',
        location: 'Test Location',
      };

      const normalized = normalizeJob(rawPayload, testSourceId);
      const saved = await persistence.saveNormalizedJobs([normalized]);

      expect(saved).toHaveLength(1);
      expect(saved[0].id).toBeDefined();
      expect(saved[0].title).toBe('Test Job');
      expect(saved[0].company).toBe('Test Company');

      await prisma.job.deleteMany({
        where: { id: { in: saved.map((j) => j.id) } },
      });
    });

    it('should save multiple jobs', async () => {
      const rawPayloads: RawJobPayload[] = [
        { title: 'Job 1', company: 'Company 1' },
        { title: 'Job 2', company: 'Company 2' },
        { title: 'Job 3', company: 'Company 3' },
      ];

      const normalized = rawPayloads.map((payload) =>
        normalizeJob(payload, testSourceId)
      );
      const saved = await persistence.saveNormalizedJobs(normalized);

      expect(saved).toHaveLength(3);

      await prisma.job.deleteMany({
        where: { id: { in: saved.map((j) => j.id) } },
      });
    });
  });

  describe('ingestJobsFromSource', () => {
    it('should ingest jobs from a new source', async () => {
      const sourceName = 'New Source ' + Date.now();
      const rawPayloads: RawJobPayload[] = [
        { title: 'Ingested Job 1', company: 'Company A' },
        { title: 'Ingested Job 2', company: 'Company B' },
      ];

      const result = await persistence.ingestJobsFromSource(
        sourceName,
        rawPayloads,
        normalizeJob
      );

      expect(result.source).toBeDefined();
      expect(result.source.name).toBe(sourceName);
      expect(result.log).toBeDefined();
      expect(result.log.status).toBe('completed');
      expect(result.log.recordCount).toBe(2);
      expect(result.jobs).toHaveLength(2);

      await prisma.job.deleteMany({
        where: { id: { in: result.jobs.map((j) => j.id) } },
      });
      await prisma.ingestionLog.delete({ where: { id: result.log.id } });
      await prisma.source.delete({ where: { id: result.source.id } });
    });

    it('should use existing source', async () => {
      const sourceName = 'Existing Source ' + Date.now();
      await persistence.sources.create({ name: sourceName });

      const rawPayloads: RawJobPayload[] = [
        { title: 'Job with Existing Source', company: 'Company' },
      ];

      const result = await persistence.ingestJobsFromSource(
        sourceName,
        rawPayloads,
        normalizeJob
      );

      expect(result.source.name).toBe(sourceName);

      await prisma.job.deleteMany({
        where: { id: { in: result.jobs.map((j) => j.id) } },
      });
      await prisma.ingestionLog.delete({ where: { id: result.log.id } });
      await prisma.source.delete({ where: { id: result.source.id } });
    });

    it('should handle errors during ingestion', async () => {
      const sourceName = 'Error Source ' + Date.now();
      const rawPayloads = [{ title: 'Job', company: 'Company' }];

      const faultyNormalizer = () => {
        throw new Error('Normalization failed');
      };

      await expect(
        persistence.ingestJobsFromSource(
          sourceName,
          rawPayloads,
          faultyNormalizer
        )
      ).rejects.toThrow('Normalization failed');

      const source = await persistence.sources.findByName(sourceName);
      if (source) {
        const logs = await persistence.ingestionLogs.listBySource(source.id);
        const failedLog = logs.find((log) => log.status === 'failed');
        
        expect(failedLog).toBeDefined();
        expect(failedLog?.errorMsg).toContain('Normalization failed');

        await prisma.ingestionLog.deleteMany({ where: { sourceId: source.id } });
        await prisma.source.delete({ where: { id: source.id } });
      }
    });
  });

  describe('repository access', () => {
    it('should provide access to jobs repository', () => {
      expect(persistence.jobs).toBeDefined();
    });

    it('should provide access to sources repository', () => {
      expect(persistence.sources).toBeDefined();
    });

    it('should provide access to ingestionLogs repository', () => {
      expect(persistence.ingestionLogs).toBeDefined();
    });
  });
});
