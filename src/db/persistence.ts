import { getPrismaClient } from './client';
import { JobRepository } from './repositories/job.repository';
import { SourceRepository } from './repositories/source.repository';
import { IngestionLogRepository } from './repositories/ingestion-log.repository';
import { NormalizedJob } from '../types/job.types';

export class PersistenceHelper {
  private jobRepo: JobRepository;
  private sourceRepo: SourceRepository;
  private ingestionLogRepo: IngestionLogRepository;

  constructor() {
    const prisma = getPrismaClient();
    this.jobRepo = new JobRepository(prisma);
    this.sourceRepo = new SourceRepository(prisma);
    this.ingestionLogRepo = new IngestionLogRepository(prisma);
  }

  get jobs() {
    return this.jobRepo;
  }

  get sources() {
    return this.sourceRepo;
  }

  get ingestionLogs() {
    return this.ingestionLogRepo;
  }

  async saveNormalizedJobs(jobs: NormalizedJob[]) {
    const savedJobs = [];
    for (const job of jobs) {
      const saved = await this.jobRepo.createFromNormalized(job);
      savedJobs.push(saved);
    }
    return savedJobs;
  }

  async ingestJobsFromSource(
    sourceName: string,
    rawPayloads: any[],
    normalizer: (payload: any, sourceId: string) => NormalizedJob
  ) {
    const source = await this.sourceRepo.findOrCreate({ name: sourceName });
    
    const log = await this.ingestionLogRepo.create({
      sourceId: source.id,
      status: 'processing',
    });

    try {
      const normalizedJobs = rawPayloads.map((payload) =>
        normalizer(payload, source.id)
      );

      const savedJobs = await this.saveNormalizedJobs(normalizedJobs);

      await this.ingestionLogRepo.complete(log.id, savedJobs.length);

      return { source, log, jobs: savedJobs };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      await this.ingestionLogRepo.complete(log.id, 0, errorMsg);
      throw error;
    }
  }
}

export function createPersistenceHelper(): PersistenceHelper {
  return new PersistenceHelper();
}
