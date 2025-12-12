import axios from 'axios';
import { SourceAdapter, ScrapeJob, ScrapedData } from '../interfaces/SourceAdapter';
import { logger } from '../utils/Logger';

export class ApiAdapter implements SourceAdapter {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  async prepare(job: ScrapeJob): Promise<ScrapeJob> {
    return job;
  }

  async fetch(job: ScrapeJob): Promise<any> {
    logger.info(`Fetching ${job.url} using ApiAdapter`);
    const proxy = job.context?.proxy;
    const config: any = {};
    if (proxy) {
        try {
            const url = new URL(proxy);
            config.proxy = {
                host: url.hostname,
                port: parseInt(url.port),
                protocol: url.protocol.replace(':', '')
            };
        } catch (e) {
             logger.warn(`Invalid proxy url: ${proxy}`);
        }
    }
    const response = await axios.get(job.url, config);
    return response.data;
  }

  async parse(json: any, job: ScrapeJob): Promise<any> {
    return json;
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
