import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
import { logger } from '../utils/Logger';

export class PdfAdapter implements SourceAdapter {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  async prepare(job: ScrapeJob): Promise<ScrapeJob> {
    return job;
  }

  async fetch(job: ScrapeJob): Promise<any> {
      // Fetch PDF buffer
      logger.info(`Fetching PDF from ${job.url}`);
      return Buffer.from("%PDF-1.4...");
  }

  async parse(buffer: any, job: ScrapeJob): Promise<any> {
    logger.info(`Parsing PDF/OCR`);
    // Simulate OCR
    return { text: "Extracted text from PDF" };
  }

  async normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData> {
    return {
        url: job.url,
        data: parsed,
        timestamp: Date.now()
    };
  }

  async persist(data: ScrapedData, job: ScrapeJob): Promise<void> {
    logger.info(`Persisting PDF data`);
  }
}
