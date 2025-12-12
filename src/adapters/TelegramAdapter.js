"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramAdapter = void 0;
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const Logger_1 = require("../utils/Logger");
class TelegramAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async prepare(job) {
        return job;
    }
    async fetch(job) {
        // In a real scenario, this might set up a webhook or poll getUpdates
        Logger_1.logger.info(`Simulating Telegram fetch for ${job.url}`);
        return { message_id: 123, text: "Hello from Telegram" };
    }
    async parse(data, job) {
        return {
            text: data.text,
            id: data.message_id
        };
    }
    async normalize(parsed, job) {
        return {
            url: job.url,
            data: parsed,
            timestamp: Date.now()
        };
    }
    async persist(data, job) {
        Logger_1.logger.info(`Persisting Telegram data`);
    }
}
exports.TelegramAdapter = TelegramAdapter;
//# sourceMappingURL=TelegramAdapter.js.map