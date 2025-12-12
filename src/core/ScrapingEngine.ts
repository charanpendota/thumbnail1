import { Scheduler } from './Scheduler';
import { SourceAdapter, ScrapeJob } from '../interfaces/SourceAdapter';
import { ProxyManager } from '../utils/ProxyManager';
import { Deduplicator } from '../utils/Deduplicator';

export class ScrapingEngine {
  private scheduler: Scheduler;
  private adapters: Map<string, SourceAdapter> = new Map();
  public proxyManager: ProxyManager;
  public deduplicator: Deduplicator;

  constructor() {
    this.proxyManager = new ProxyManager();
    this.deduplicator = new Deduplicator();
    this.scheduler = new Scheduler(this.proxyManager, this.deduplicator);
  }

  registerAdapter(adapter: SourceAdapter) {
    this.adapters.set(adapter.name, adapter);
  }

  async submitJob(job: ScrapeJob): Promise<void> {
    const adapter = this.adapters.get(job.source);
    if (!adapter) {
      throw new Error(`No adapter found for source: ${job.source}`);
    }
    return this.scheduler.schedule(adapter, job);
  }
}
