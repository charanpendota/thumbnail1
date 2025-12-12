"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfAdapter = void 0;
const SourceAdapter_1 = require("../interfaces/SourceAdapter");
const Logger_1 = require("../utils/Logger");
class PdfAdapter {
    name;
    constructor(name) {
        this.name = name;
    }
    async prepare(job) {
        return job;
    }
    async fetch(job) {
        // Fetch PDF buffer
        Logger_1.logger.info(`Fetching PDF from ${job.url}`);
        return Buffer.from("%PDF-1.4...");
    }
    async parse(buffer, job) {
        Logger_1.logger.info(`Parsing PDF/OCR`);
        // Simulate OCR
        return { text: "Extracted text from PDF" };
    }
    async normalize(parsed, job) {
        return {
            url: job.url,
            data: parsed,
            timestamp: Date.now()
        };
    }
    async persist(data, job) {
        Logger_1.logger.info(`Persisting PDF data`);
    }
}
exports.PdfAdapter = PdfAdapter;
//# sourceMappingURL=PdfAdapter.js.map