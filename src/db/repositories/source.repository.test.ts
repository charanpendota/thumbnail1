import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { SourceRepository } from './source.repository';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:51214/template1';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const sourceRepo = new SourceRepository(prisma);

afterAll(async () => {
  await prisma.$disconnect();
});

describe('SourceRepository', () => {
  describe('create', () => {
    it('should create a source', async () => {
      const source = await sourceRepo.create({
        name: 'Test Source ' + Date.now(),
        url: 'https://test.com',
      });

      expect(source.id).toBeDefined();
      expect(source.name).toContain('Test Source');
      expect(source.url).toBe('https://test.com');
      expect(source.createdAt).toBeInstanceOf(Date);
      expect(source.updatedAt).toBeInstanceOf(Date);

      await prisma.source.delete({ where: { id: source.id } });
    });

    it('should create a source without URL', async () => {
      const source = await sourceRepo.create({
        name: 'No URL Source ' + Date.now(),
      });

      expect(source.id).toBeDefined();
      expect(source.url).toBeNull();

      await prisma.source.delete({ where: { id: source.id } });
    });
  });

  describe('findById', () => {
    it('should find a source by id', async () => {
      const created = await sourceRepo.create({
        name: 'Find By ID ' + Date.now(),
      });

      const found = await sourceRepo.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);

      await prisma.source.delete({ where: { id: created.id } });
    });

    it('should return null for non-existent id', async () => {
      const found = await sourceRepo.findById('00000000-0000-0000-0000-000000000000');

      expect(found).toBeNull();
    });
  });

  describe('findByName', () => {
    it('should find a source by name', async () => {
      const uniqueName = 'Unique Name ' + Date.now();
      const created = await sourceRepo.create({ name: uniqueName });

      const found = await sourceRepo.findByName(uniqueName);

      expect(found).not.toBeNull();
      expect(found?.name).toBe(uniqueName);

      await prisma.source.delete({ where: { id: created.id } });
    });

    it('should return null for non-existent name', async () => {
      const found = await sourceRepo.findByName('Non-existent Source ' + Date.now());

      expect(found).toBeNull();
    });
  });

  describe('findOrCreate', () => {
    it('should create a new source if it does not exist', async () => {
      const uniqueName = 'New Source ' + Date.now();
      const source = await sourceRepo.findOrCreate({ name: uniqueName });

      expect(source.id).toBeDefined();
      expect(source.name).toBe(uniqueName);

      await prisma.source.delete({ where: { id: source.id } });
    });

    it('should return existing source if it exists', async () => {
      const uniqueName = 'Existing Source ' + Date.now();
      const created = await sourceRepo.create({ name: uniqueName });

      const found = await sourceRepo.findOrCreate({ name: uniqueName });

      expect(found.id).toBe(created.id);

      await prisma.source.delete({ where: { id: created.id } });
    });
  });

  describe('list', () => {
    it('should list all sources', async () => {
      const source1 = await sourceRepo.create({ name: 'List Test 1 ' + Date.now() });
      const source2 = await sourceRepo.create({ name: 'List Test 2 ' + Date.now() });

      const sources = await sourceRepo.list();

      expect(sources.length).toBeGreaterThanOrEqual(2);

      await prisma.source.deleteMany({
        where: { id: { in: [source1.id, source2.id] } },
      });
    });
  });

  describe('update', () => {
    it('should update a source', async () => {
      const created = await sourceRepo.create({
        name: 'Update Test ' + Date.now(),
        url: 'https://old.com',
      });

      const updated = await sourceRepo.update(created.id, {
        url: 'https://new.com',
      });

      expect(updated.id).toBe(created.id);
      expect(updated.url).toBe('https://new.com');

      await prisma.source.delete({ where: { id: created.id } });
    });
  });

  describe('delete', () => {
    it('should delete a source', async () => {
      const created = await sourceRepo.create({
        name: 'Delete Test ' + Date.now(),
      });

      const deleted = await sourceRepo.delete(created.id);

      expect(deleted.id).toBe(created.id);

      const found = await sourceRepo.findById(created.id);
      expect(found).toBeNull();
    });
  });
});
