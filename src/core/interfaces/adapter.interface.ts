export interface AdapterConfig {
  name: string;
  enabled: boolean;
  timeout?: number;
  maxRetries?: number;
  [key: string]: unknown;
}

export interface ScrapedData {
  id: string;
  source: string;
  timestamp: Date;
  data: unknown;
  metadata?: Record<string, unknown>;
}

export interface ScrapeResult {
  success: boolean;
  data?: ScrapedData[];
  error?: Error;
  duration: number;
}

export interface IAdapter {
  name: string;
  initialize(): Promise<void>;
  scrape(params?: unknown): Promise<ScrapeResult>;
  validate(data: unknown): boolean;
  shutdown(): Promise<void>;
}
