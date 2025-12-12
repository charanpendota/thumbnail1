"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuppeteerAdapter = void 0;
const puppeteer_1 = __importDefault(require("puppeteer"));
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const Logger_1 = require("../utils/Logger");
class PuppeteerAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async prepare(job) {
        return job;
    }
    async fetch(job) {
        Logger_1.logger.info(`Fetching ${job.url} using PuppeteerAdapter`);
        const proxy = job.context?.proxy;
        const args = ['--no-sandbox', '--disable-setuid-sandbox'];
        if (proxy) {
            args.push(`--proxy-server=${proxy}`);
        }
        const browser = await puppeteer_1.default.launch({ args });
        try {
            const page = await browser.newPage();
            await page.goto(job.url, { waitUntil: 'networkidle2' });
            const content = await page.content();
            return content;
        }
        finally {
            await browser.close();
        }
    }
    async parse(html, job) {
        // We can use cheerio here too, or puppeteer evaluation during fetch.
        // Since fetch returns content string, let's assume we use simple regex or string manipulation for this example
        // or just return the length to show it worked.
        return {
            length: html.length,
            hasBody: html.includes('<body')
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
        Logger_1.logger.info(`Persisting data for ${job.url}`);
    }
}
exports.PuppeteerAdapter = PuppeteerAdapter;
//# sourceMappingURL=PuppeteerAdapter.js.map