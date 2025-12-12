import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { IngestionLogRepository } from './ingestion-log.repository';
import { SourceRepository } from './source.repository';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:51214/template1';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const ingestionLogRepo = new IngestionLogRepository(prisma);
const sourceRepo = new SourceRepository(prisma);

let testSourceId: string;

beforeAll(async () => {
  const source = await sourceRepo.create({
    name: 'Ingestion Test Source ' + Date.now(),
  });
  testSourceId = source.id;
});

afterAll(async () => {
  await prisma.ingestionLog.deleteMany({ where: { sourceId: testSourceId } });
  await prisma.source.delete({ where: { id: testSourceId } });
  await prisma.$disconnect();
});

describe('IngestionLogRepository', () => {
  describe('create', () => {
    it('should create an ingestion log', async () => {
      const log = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'pending',
      });

      expect(log.id).toBeDefined();
      expect(log.sourceId).toBe(testSourceId);
      expect(log.status).toBe('pending');
      expect(log.recordCount).toBe(0);
      expect(log.startedAt).toBeInstanceOf(Date);

      await prisma.ingestionLog.delete({ where: { id: log.id } });
    });

    it('should create an ingestion log with record count', async () => {
      const log = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'processing',
        recordCount: 10,
      });

      expect(log.recordCount).toBe(10);

      await prisma.ingestionLog.delete({ where: { id: log.id } });
    });
  });

  describe('findById', () => {
    it('should find an ingestion log by id', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'pending',
      });

      const found = await ingestionLogRepo.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });

    it('should return null for non-existent id', async () => {
      const found = await ingestionLogRepo.findById(
        '00000000-0000-0000-0000-000000000000'
      );

      expect(found).toBeNull();
    });
  });

  describe('updateStatus', () => {
    it('should update the status', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'pending',
      });

      const updated = await ingestionLogRepo.updateStatus(
        created.id,
        'processing'
      );

      expect(updated.status).toBe('processing');

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });

    it('should update with record count', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'pending',
      });

      const updated = await ingestionLogRepo.updateStatus(
        created.id,
        'processing',
        { recordCount: 5 }
      );

      expect(updated.recordCount).toBe(5);

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });

    it('should mark as completed', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'pending',
      });

      const updated = await ingestionLogRepo.updateStatus(
        created.id,
        'completed',
        { completed: true, recordCount: 10 }
      );

      expect(updated.status).toBe('completed');
      expect(updated.completedAt).toBeInstanceOf(Date);

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });
  });

  describe('complete', () => {
    it('should complete successfully', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'processing',
      });

      const completed = await ingestionLogRepo.complete(created.id, 15);

      expect(completed.status).toBe('completed');
      expect(completed.recordCount).toBe(15);
      expect(completed.completedAt).toBeInstanceOf(Date);
      expect(completed.errorMsg).toBeNull();

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });

    it('should complete with error', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'processing',
      });

      const completed = await ingestionLogRepo.complete(
        created.id,
        0,
        'Test error'
      );

      expect(completed.status).toBe('failed');
      expect(completed.recordCount).toBe(0);
      expect(completed.errorMsg).toBe('Test error');
      expect(completed.completedAt).toBeInstanceOf(Date);

      await prisma.ingestionLog.delete({ where: { id: created.id } });
    });
  });

  describe('listBySource', () => {
    it('should list logs for a source', async () => {
      const log1 = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'completed',
      });
      const log2 = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'failed',
      });

      const logs = await ingestionLogRepo.listBySource(testSourceId);

      expect(logs.length).toBeGreaterThanOrEqual(2);

      await prisma.ingestionLog.deleteMany({
        where: { id: { in: [log1.id, log2.id] } },
      });
    });

    it('should respect limit and offset', async () => {
      const logs = await ingestionLogRepo.listBySource(testSourceId, {
        limit: 1,
        offset: 0,
      });

      expect(logs.length).toBeLessThanOrEqual(1);
    });
  });

  describe('list', () => {
    it('should list all logs', async () => {
      const log = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'completed',
      });

      const logs = await ingestionLogRepo.list();

      expect(logs.length).toBeGreaterThanOrEqual(1);

      await prisma.ingestionLog.delete({ where: { id: log.id } });
    });
  });

  describe('delete', () => {
    it('should delete a log', async () => {
      const created = await ingestionLogRepo.create({
        sourceId: testSourceId,
        status: 'completed',
      });

      const deleted = await ingestionLogRepo.delete(created.id);

      expect(deleted.id).toBe(created.id);

      const found = await ingestionLogRepo.findById(created.id);
      expect(found).toBeNull();
    });
  });
});
