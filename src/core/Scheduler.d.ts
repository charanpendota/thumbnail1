import { SourceAdapter, ScrapeJob } from '../interfaces/SourceAdapter';
import { ProxyManager } from '../utils/ProxyManager';
import { Deduplicator } from '../utils/Deduplicator';
export declare class Scheduler {
    private proxyManager;
    private deduplicator;
    private globalLimiter;
    private sourceLimiters;
    constructor(proxyManager: ProxyManager, deduplicator: Deduplicator);
    private getSourceLimiter;
    schedule(adapter: SourceAdapter, job: ScrapeJob): Promise<void>;
    private executeJobWithRetry;
    private runLifecycle;
}
//# sourceMappingURL=Scheduler.d.ts.map