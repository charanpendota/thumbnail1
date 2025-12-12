"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiAdapter = void 0;
const axios_1 = __importDefault(require("axios"));
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const Logger_1 = require("../utils/Logger");
class ApiAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async prepare(job) {
        return job;
    }
    async fetch(job) {
        Logger_1.logger.info(`Fetching ${job.url} using ApiAdapter`);
        const proxy = job.context?.proxy;
        const config = {};
        if (proxy) {
            try {
                const url = new URL(proxy);
                config.proxy = {
                    host: url.hostname,
                    port: parseInt(url.port),
                    protocol: url.protocol.replace(':', '')
                };
            }
            catch (e) {
                Logger_1.logger.warn(`Invalid proxy url: ${proxy}`);
            }
        }
        const response = await axios_1.default.get(job.url, config);
        return response.data;
    }
    async parse(json, job) {
        return json;
    }
    async normalize(parsed, job) {
        return {
            url: job.url,
            data: parsed,
            timestamp: Date.now()
        };
    }
    async persist(data, job) {
        Logger_1.logger.info(`Persisting data for ${job.url}`);
    }
}
exports.ApiAdapter = ApiAdapter;
//# sourceMappingURL=ApiAdapter.js.map