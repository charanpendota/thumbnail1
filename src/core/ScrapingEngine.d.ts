import { SourceAdapter, ScrapeJob } from '../interfaces/SourceAdapter';
import { ProxyManager } from '../utils/ProxyManager';
import { Deduplicator } from '../utils/Deduplicator';
export declare class ScrapingEngine {
    private scheduler;
    private adapters;
    proxyManager: ProxyManager;
    deduplicator: Deduplicator;
    constructor();
    registerAdapter(adapter: SourceAdapter): void;
    submitJob(job: ScrapeJob): Promise<void>;
}
//# sourceMappingURL=ScrapingEngine.d.ts.map