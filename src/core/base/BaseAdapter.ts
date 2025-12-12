import {
  IAdapter,
  AdapterConfig,
  ScrapeResult,
  ScrapedData,
} from '../interfaces/adapter.interface';
import { logger } from '../logger';
import { config } from '../config';

export abstract class BaseAdapter implements IAdapter {
  protected config: AdapterConfig;
  protected timeout: number;
  protected maxRetries: number;

  constructor(adapterConfig: AdapterConfig) {
    this.config = adapterConfig;
    this.timeout = adapterConfig.timeout || config.scraping.timeout;
    this.maxRetries = adapterConfig.maxRetries || config.scraping.maxRetries;
  }

  abstract get name(): string;

  async initialize(): Promise<void> {
    logger.info(`Initializing adapter: ${this.name}`);
  }

  async scrape(params?: unknown): Promise<ScrapeResult> {
    const startTime = Date.now();
    logger.info(`Starting scrape for adapter: ${this.name}`, { params });

    try {
      const data = await this.executeWithRetry(params);
      const duration = Date.now() - startTime;

      logger.info(`Scrape completed for adapter: ${this.name}`, {
        duration,
        dataCount: data.length,
      });

      return {
        success: true,
        data,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error(`Scrape failed for adapter: ${this.name}`, { error, duration });

      return {
        success: false,
        error: error as Error,
        duration,
      };
    }
  }

  protected async executeWithRetry(params?: unknown): Promise<ScrapedData[]> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        return await this.executeScrape(params);
      } catch (error) {
        lastError = error as Error;
        logger.warn(`Scrape attempt ${attempt + 1} failed for adapter: ${this.name}`, {
          error: lastError.message,
        });

        if (attempt < this.maxRetries - 1) {
          await this.delay(config.scraping.retryDelay * (attempt + 1));
        }
      }
    }

    throw lastError || new Error('Unknown error occurred');
  }

  protected abstract executeScrape(params?: unknown): Promise<ScrapedData[]>;

  abstract validate(data: unknown): boolean;

  async shutdown(): Promise<void> {
    logger.info(`Shutting down adapter: ${this.name}`);
  }

  protected delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
