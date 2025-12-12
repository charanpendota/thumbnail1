import Bottleneck from 'bottleneck';
import { SourceAdapter, ScrapeJob } from '../interfaces/SourceAdapter';
import { ProxyManager } from '../utils/ProxyManager';
import { Deduplicator } from '../utils/Deduplicator';
import { logger } from '../utils/Logger';

export class Scheduler {
  private proxyManager: ProxyManager;
  private deduplicator: Deduplicator;
  private globalLimiter: Bottleneck;
  private sourceLimiters: Map<string, Bottleneck> = new Map();

  constructor(proxyManager: ProxyManager, deduplicator: Deduplicator) {
    this.proxyManager = proxyManager;
    this.deduplicator = deduplicator;
    this.globalLimiter = new Bottleneck({ maxConcurrent: 10 });
  }

  private getSourceLimiter(source: string): Bottleneck {
    if (!this.sourceLimiters.has(source)) {
      const limiter = new Bottleneck({
        maxConcurrent: 1, // Default per-source concurrency
        minTime: 1000,    // Default per-source rate limit (1s)
      });
      limiter.chain(this.globalLimiter);
      this.sourceLimiters.set(source, limiter);
    }
    return this.sourceLimiters.get(source)!;
  }

  async schedule(adapter: SourceAdapter, job: ScrapeJob): Promise<void> {
    const limiter = this.getSourceLimiter(job.source);
    
    // We wrap the execution to handle the promise return
    return limiter.schedule(() => this.executeJobWithRetry(adapter, job));
  }

  private async executeJobWithRetry(adapter: SourceAdapter, job: ScrapeJob, maxRetries = 3): Promise<void> {
    let attempt = 0;
    while (attempt <= maxRetries) {
      attempt++;
      try {
        await this.runLifecycle(adapter, job, attempt);
        return; // Success
      } catch (error) {
        logger.error(`Job ${job.id} failed attempt ${attempt}/${maxRetries + 1}: ${(error as Error).message}`);
        
        if (attempt > maxRetries) {
          logger.error(`Job ${job.id} failed permanently.`);
          throw error;
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        logger.info(`Retrying job ${job.id} in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  private async runLifecycle(adapter: SourceAdapter, job: ScrapeJob, attempt: number): Promise<void> {
      const proxy = this.proxyManager.getNextProxy();
      if (proxy) {
          job.context = { ...job.context, proxy };
      }

      logger.info(`Starting job ${job.id} [${job.source}] (Attempt ${attempt}) with proxy ${proxy || 'none'}`);

      const preparedJob = await adapter.prepare(job);
      const rawData = await adapter.fetch(preparedJob);
      const parsed = await adapter.parse(rawData, preparedJob);
      const normalized = await adapter.normalize(parsed, preparedJob);

      if (!this.deduplicator.isDuplicate(normalized)) {
          await adapter.persist(normalized, preparedJob);
          this.deduplicator.add(normalized);
          logger.info(`Job ${job.id} completed successfully.`);
      } else {
          logger.info(`Job ${job.id} skipped (duplicate).`);
      }
  }
}
