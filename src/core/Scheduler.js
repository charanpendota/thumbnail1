"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Scheduler = void 0;
const bottleneck_1 = __importDefault(require("bottleneck"));
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const ProxyManager_1 = require("../utils/ProxyManager");
const Deduplicator_1 = require("../utils/Deduplicator");
const Logger_1 = require("../utils/Logger");
class Scheduler {
    proxyManager;
    deduplicator;
    globalLimiter;
    sourceLimiters = new Map();
    constructor(proxyManager, deduplicator) {
        this.proxyManager = proxyManager;
        this.deduplicator = deduplicator;
        this.globalLimiter = new bottleneck_1.default({ maxConcurrent: 10 });
    }
    getSourceLimiter(source) {
        if (!this.sourceLimiters.has(source)) {
            const limiter = new bottleneck_1.default({
                maxConcurrent: 1, // Default per-source concurrency
                minTime: 1000, // Default per-source rate limit (1s)
            });
            limiter.chain(this.globalLimiter);
            this.sourceLimiters.set(source, limiter);
        }
        return this.sourceLimiters.get(source);
    }
    async schedule(adapter, job) {
        const limiter = this.getSourceLimiter(job.source);
        // We wrap the execution to handle the promise return
        return limiter.schedule(() => this.executeJobWithRetry(adapter, job));
    }
    async executeJobWithRetry(adapter, job, maxRetries = 3) {
        let attempt = 0;
        while (attempt <= maxRetries) {
            attempt++;
            try {
                await this.runLifecycle(adapter, job, attempt);
                return; // Success
            }
            catch (error) {
                Logger_1.logger.error(`Job ${job.id} failed attempt ${attempt}/${maxRetries + 1}: ${error.message}`);
                if (attempt > maxRetries) {
                    Logger_1.logger.error(`Job ${job.id} failed permanently.`);
                    throw error;
                }
                // Exponential backoff
                const delay = Math.pow(2, attempt) * 1000;
                Logger_1.logger.info(`Retrying job ${job.id} in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    async runLifecycle(adapter, job, attempt) {
        const proxy = this.proxyManager.getNextProxy();
        if (proxy) {
            job.context = { ...job.context, proxy };
        }
        Logger_1.logger.info(`Starting job ${job.id} [${job.source}] (Attempt ${attempt}) with proxy ${proxy || 'none'}`);
        const preparedJob = await adapter.prepare(job);
        const rawData = await adapter.fetch(preparedJob);
        const parsed = await adapter.parse(rawData, preparedJob);
        const normalized = await adapter.normalize(parsed, preparedJob);
        if (!this.deduplicator.isDuplicate(normalized)) {
            await adapter.persist(normalized, preparedJob);
            this.deduplicator.add(normalized);
            Logger_1.logger.info(`Job ${job.id} completed successfully.`);
        }
        else {
            Logger_1.logger.info(`Job ${job.id} skipped (duplicate).`);
        }
    }
}
exports.Scheduler = Scheduler;
//# sourceMappingURL=Scheduler.js.map