"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScrapingEngine = void 0;
const Scheduler_1 = require("./Scheduler");
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const ProxyManager_1 = require("../utils/ProxyManager");
const Deduplicator_1 = require("../utils/Deduplicator");
class ScrapingEngine {
    scheduler;
    adapters = new Map();
    proxyManager;
    deduplicator;
    constructor() {
        this.proxyManager = new ProxyManager_1.ProxyManager();
        this.deduplicator = new Deduplicator_1.Deduplicator();
        this.scheduler = new Scheduler_1.Scheduler(this.proxyManager, this.deduplicator);
    }
    registerAdapter(adapter) {
        this.adapters.set(adapter.name, adapter);
    }
    async submitJob(job) {
        const adapter = this.adapters.get(job.source);
        if (!adapter) {
            throw new Error(`No adapter found for source: ${job.source}`);
        }
        return this.scheduler.schedule(adapter, job);
    }
}
exports.ScrapingEngine = ScrapingEngine;
//# sourceMappingURL=ScrapingEngine.js.map