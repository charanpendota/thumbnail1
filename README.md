# Scraping Engine

A robust scraping engine supporting multiple adapters (Cheerio, Puppeteer, API, Telegram, PDF) with a scheduler handling concurrency, rate limiting, retries, and proxy rotation.

## Features

- **Multi-Strategy Scraping**: 
  - Static (Cheerio)
  - Dynamic (Puppeteer)
  - API (Axios)
  - Telegram (Webhook simulation)
  - PDF/OCR
- **Advanced Scheduling**:
  - Global concurrency limit (10 concurrent jobs)
  - Per-source rate limiting (1 request/second)
  - Automatic retries with exponential backoff
- **Proxy Management**: Round-robin proxy rotation.
- **Deduplication**: Content-based deduplication using SHA256 hashes.
- **Structured Logging**: JSON logging via Winston.

## Usage

```typescript
import { ScrapingEngine, CheerioAdapter, ScrapeJob } from './src';

const engine = new ScrapingEngine();

// Register adapters
engine.registerAdapter(new CheerioAdapter('cheerio'));

// Add proxies
engine.proxyManager.addProxy('http://proxy.example.com:8080');

// Submit a job
const job: ScrapeJob = {
    id: 'job-1',
    url: 'https://example.com',
    source: 'cheerio'
};

engine.submitJob(job).then(() => {
    console.log('Job completed');
}).catch(err => {
    console.error('Job failed', err);
});
```

## Testing

Run tests with:

```bash
npm test
```

## Build

Build the project with:

```bash
npm run build
```
