"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheerioAdapter = void 0;
const cheerio = __importStar(require("cheerio"));
const axios_1 = __importDefault(require("axios"));
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const Logger_1 = require("../utils/Logger");
class CheerioAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async prepare(job) {
        return job;
    }
    async fetch(job) {
        Logger_1.logger.info(`Fetching ${job.url} using CheerioAdapter`);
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
    async parse(html, job) {
        const $ = cheerio.load(html);
        return {
            title: $('title').text(),
            metaDescription: $('meta[name="description"]').attr('content')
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
        Logger_1.logger.info(`Persisting data for ${job.url}: ${JSON.stringify(data.data)}`);
    }
}
exports.CheerioAdapter = CheerioAdapter;
//# sourceMappingURL=CheerioAdapter.js.map