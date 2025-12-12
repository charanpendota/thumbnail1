# Quick Start Guide

Get up and running with the scraping framework in 5 minutes.

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env if needed (defaults work for development)
```

## Run the Example

```bash
# Development mode (with hot reload via ts-node)
npm run dev

# Production mode
npm run build
npm start
```

You should see output like:

```
[2025-12-12T19:42:44.715Z] [INFO] Starting scraping framework {"env":"development","appName":"scraping-framework"}
[2025-12-12T19:42:44.718Z] [INFO] Adapter registered: example-adapter {"workerId":"worker-1"}
[2025-12-12T19:42:44.718Z] [INFO] Starting worker: worker-1
...
[2025-12-12T19:42:45.723Z] [INFO] Scraping framework stopped
```

## Verify Installation

```bash
# Run all verification checks
npm run typecheck  # ✓ Type checking
npm run lint       # ✓ Linting
npm test           # ✓ Tests
```

## Create Your First Adapter

### 1. Create adapter directory

```bash
mkdir -p src/adapters/my-adapter
```

### 2. Create adapter file

Create `src/adapters/my-adapter/MyAdapter.ts`:

```typescript
import { BaseAdapter } from '../../core/base/BaseAdapter';
import { AdapterConfig, ScrapedData } from '../../core/interfaces/adapter.interface';
import { generateId } from '../../shared';

export class MyAdapter extends BaseAdapter {
  constructor(config: AdapterConfig) {
    super(config);
  }

  get name(): string {
    return 'my-adapter';
  }

  protected async executeScrape(params?: unknown): Promise<ScrapedData[]> {
    // Your scraping logic here
    const data: ScrapedData = {
      id: generateId('my-adapter'),
      source: this.name,
      timestamp: new Date(),
      data: {
        // Your scraped data
        message: 'Hello from my adapter!',
      },
    };

    return [data];
  }

  validate(data: unknown): boolean {
    // Your validation logic
    return true;
  }
}
```

### 3. Export adapter

Create `src/adapters/my-adapter/index.ts`:

```typescript
export * from './MyAdapter';
```

Update `src/adapters/index.ts`:

```typescript
export * from './example';
export * from './my-adapter'; // Add this line
```

### 4. Use your adapter

Update `src/index.ts`:

```typescript
import { config, logger } from './core';
import { ExampleAdapter, MyAdapter } from './adapters'; // Import MyAdapter
import { ScraperWorker } from './workers';
import { generateId } from './shared';

async function main(): Promise<void> {
  logger.info('Starting scraping framework', {
    env: config.app.env,
    appName: config.app.appName,
  });

  // Create adapters
  const exampleAdapter = new ExampleAdapter({
    name: 'example-adapter',
    enabled: true,
  });

  const myAdapter = new MyAdapter({
    name: 'my-adapter',
    enabled: true,
  });

  // Create worker and register adapters
  const worker = new ScraperWorker('worker-1');
  worker.registerAdapter(exampleAdapter);
  worker.registerAdapter(myAdapter); // Register your adapter

  await worker.start();

  // Execute tasks
  const task1 = {
    id: generateId('task'),
    adapterName: 'example-adapter',
    params: { test: 'example' },
    createdAt: new Date(),
  };

  const task2 = {
    id: generateId('task'),
    adapterName: 'my-adapter', // Use your adapter
    params: { test: 'my-adapter' },
    createdAt: new Date(),
  };

  logger.info('Executing tasks');
  const result1 = await worker.executeTask(task1);
  const result2 = await worker.executeTask(task2);

  logger.info('Task results', {
    task1: result1.result.success,
    task2: result2.result.success,
  });

  await worker.stop();

  logger.info('Scraping framework stopped');
}

main().catch((error) => {
  logger.error('Fatal error', { error });
  process.exit(1);
});
```

### 5. Run your adapter

```bash
npm run dev
```

## Common Commands

| Command                 | Description              |
| ----------------------- | ------------------------ |
| `npm run dev`           | Run in development mode  |
| `npm run build`         | Build for production     |
| `npm start`             | Run production build     |
| `npm test`              | Run tests                |
| `npm run test:watch`    | Run tests in watch mode  |
| `npm run test:coverage` | Generate coverage report |
| `npm run lint`          | Check linting            |
| `npm run lint:fix`      | Fix linting issues       |
| `npm run format`        | Format code              |
| `npm run typecheck`     | Check TypeScript types   |

## Project Structure

```
src/
├── adapters/          # Your scraping adapters go here
├── core/              # Framework core (don't modify)
├── workers/           # Worker implementations
└── shared/            # Shared utilities
```

## Environment Variables

Edit `.env` to customize:

```env
NODE_ENV=development
APP_NAME=scraping-framework
LOG_LEVEL=info
SCRAPING_TIMEOUT=30000
SCRAPING_MAX_RETRIES=3
```

## Testing Your Adapter

Create `src/adapters/my-adapter/__tests__/MyAdapter.test.ts`:

```typescript
import { MyAdapter } from '../MyAdapter';

describe('MyAdapter', () => {
  let adapter: MyAdapter;

  beforeEach(() => {
    adapter = new MyAdapter({
      name: 'my-adapter',
      enabled: true,
    });
  });

  afterEach(async () => {
    await adapter.shutdown();
  });

  it('should scrape data successfully', async () => {
    const result = await adapter.scrape();

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.length).toBeGreaterThan(0);
  });

  it('should validate data', () => {
    const validData = {
      id: 'test',
      source: 'my-adapter',
      timestamp: new Date(),
      data: {},
    };

    expect(adapter.validate(validData)).toBe(true);
  });
});
```

Run tests:

```bash
npm test
```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [ARCHITECTURE.md](ARCHITECTURE.md) for framework design
- See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines
- Review example adapter in `src/adapters/example/`

## Need Help?

- Check the documentation files
- Look at the example adapter
- Review the shared utilities in `src/shared/`
- All base functionality is in `src/core/`

Happy scraping! 🚀
