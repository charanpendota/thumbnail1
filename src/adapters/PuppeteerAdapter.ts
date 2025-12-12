import puppeteer from 'puppeteer';
import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
import { logger } from '../utils/Logger';

export class PuppeteerAdapter implements SourceAdapter {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  async prepare(job: ScrapeJob): Promise<ScrapeJob> {
    return job;
  }

  async fetch(job: ScrapeJob): Promise<any> {
    logger.info(`Fetching ${job.url} using PuppeteerAdapter`);
    const proxy = job.context?.proxy;
    const args = ['--no-sandbox', '--disable-setuid-sandbox'];
    
    if (proxy) {
        args.push(`--proxy-server=${proxy}`);
    }

    const browser = await puppeteer.launch({ args });
    try {
        const page = await browser.newPage();
        await page.goto(job.url, { waitUntil: 'networkidle2' });
        const content = await page.content();
        return content;
    } finally {
        await browser.close();
    }
  }

  async parse(html: any, job: ScrapeJob): Promise<any> {
    // We can use cheerio here too, or puppeteer evaluation during fetch.
    // Since fetch returns content string, let's assume we use simple regex or string manipulation for this example
    // or just return the length to show it worked.
    return {
        length: html.length,
        hasBody: html.includes('<body')
    };
  }

  async normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData> {
    return {
        url: job.url,
        data: parsed,
        timestamp: Date.now()
    };
  }

  async persist(data: ScrapedData, job: ScrapeJob): Promise<void> {
    logger.info(`Persisting data for ${job.url}`);
  }
}
