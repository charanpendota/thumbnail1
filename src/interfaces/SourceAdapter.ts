export interface ScrapeJob {
  id: string;
  url: string;
  source: string; // e.g., 'source-a', 'source-b'
  context?: any;
}

export interface ScrapedData {
  url: string;
  data: any;
  timestamp: number;
}

export interface SourceAdapter {
  name: string;
  
  prepare(job: ScrapeJob): Promise<ScrapeJob>;
  fetch(job: ScrapeJob): Promise<any>; // Returns raw data (string, buffer, json)
  parse(raw: any, job: ScrapeJob): Promise<any>; // Returns parsed structure
  normalize(parsed: any, job: ScrapeJob): Promise<ScrapedData>; // Returns normalized data
  persist(data: ScrapedData, job: ScrapeJob): Promise<void>;
}
