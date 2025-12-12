# Scraping Framework

A modular, TypeScript-based scraping framework designed for multi-source data collection with a monorepo structure.

## Features

- 🏗️ **Modular Architecture**: Easily add new scraping adapters
- 🔄 **Built-in Retry Logic**: Automatic retry with exponential backoff
- 🔧 **Type-Safe**: Full TypeScript support with strict type checking
- 🧪 **Testing**: Jest testing framework pre-configured
- 📝 **Code Quality**: ESLint and Prettier for consistent code style
- 🪝 **Git Hooks**: Husky for pre-commit validation
- ⚙️ **Environment-based Configuration**: Secure configuration management with dotenv
- 🏃 **Worker System**: Concurrent scraping with worker management

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Getting Started

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd thumbnail1
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` file with your configuration values.

### Running the Framework

#### Development Mode

Run with ts-node for development:

```bash
npm run dev
```

#### Production Mode

1. Build the project:

```bash
npm run build
```

2. Run the compiled code:

```bash
npm start
```

## Project Structure

```
.
├── src/
│   ├── core/              # Core framework components
│   │   ├── config/        # Configuration management
│   │   ├── logger/        # Logging utilities
│   │   ├── interfaces/    # TypeScript interfaces
│   │   └── base/          # Base classes (BaseAdapter, BaseWorker)
│   ├── adapters/          # Scraping adapters
│   │   └── example/       # Example adapter implementation
│   ├── workers/           # Worker implementations
│   └── shared/            # Shared utilities
│       └── utils/         # Utility functions
├── dist/                  # Compiled JavaScript (generated)
├── coverage/              # Test coverage reports (generated)
├── .env.example           # Example environment variables
└── package.json           # Project dependencies and scripts
```

## Creating a New Adapter

1. Create a new directory under `src/adapters/`:

```bash
mkdir src/adapters/my-adapter
```

2. Create your adapter class extending `BaseAdapter`:

```typescript
// src/adapters/my-adapter/MyAdapter.ts
import { BaseAdapter } from '../../core/base/BaseAdapter';
import { AdapterConfig, ScrapedData } from '../../core/interfaces/adapter.interface';

export class MyAdapter extends BaseAdapter {
  constructor(config: AdapterConfig) {
    super(config);
  }

  get name(): string {
    return 'my-adapter';
  }

  protected async executeScrape(params?: unknown): Promise<ScrapedData[]> {
    // Implement your scraping logic here
    const data: ScrapedData = {
      id: this.generateId(),
      source: this.name,
      timestamp: new Date(),
      data: {
        // Your scraped data
      },
    };

    return [data];
  }

  validate(data: unknown): boolean {
    // Implement validation logic
    return true;
  }
}
```

3. Export your adapter:

```typescript
// src/adapters/my-adapter/index.ts
export * from './MyAdapter';
```

4. Register the adapter in `src/adapters/index.ts`:

```typescript
export * from './my-adapter';
```

## Configuration

Configuration is managed through environment variables. Copy `.env.example` to `.env` and customize:

```env
# Application Configuration
NODE_ENV=development
APP_NAME=scraping-framework
APP_PORT=3000
LOG_LEVEL=info

# Scraping Configuration
SCRAPING_TIMEOUT=30000
SCRAPING_MAX_RETRIES=3
SCRAPING_RETRY_DELAY=1000
SCRAPING_RATE_LIMIT=10
SCRAPING_CONCURRENT_WORKERS=5
```

### Configuration Structure

The configuration is loaded from environment variables and organized into:

- `app`: Application-level settings
- `scraping`: Scraping-specific settings

Access configuration in your code:

```typescript
import { config } from './core';

console.log(config.app.env);
console.log(config.scraping.timeout);
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run build:clean` - Clean build and recompile
- `npm run dev` - Run in development mode with ts-node
- `npm start` - Run compiled JavaScript
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report
- `npm run lint` - Lint code with ESLint
- `npm run lint:fix` - Fix linting issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run typecheck` - Run TypeScript type checking

## Testing

The project uses Jest for testing. Tests are co-located with source files in `__tests__` directories.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Writing Tests

```typescript
// src/adapters/my-adapter/__tests__/MyAdapter.test.ts
import { MyAdapter } from '../MyAdapter';

describe('MyAdapter', () => {
  let adapter: MyAdapter;

  beforeEach(() => {
    adapter = new MyAdapter({
      name: 'my-adapter',
      enabled: true,
    });
  });

  it('should scrape data successfully', async () => {
    const result = await adapter.scrape();
    expect(result.success).toBe(true);
  });
});
```

## Code Quality

### Linting

The project uses ESLint with TypeScript support:

```bash
# Check for linting issues
npm run lint

# Auto-fix linting issues
npm run lint:fix
```

### Formatting

Prettier is configured for consistent code formatting:

```bash
# Format all files
npm run format

# Check formatting
npm run format:check
```

### Git Hooks

Husky is configured to run checks before commits:

- Linting
- Type checking
- Tests

These hooks ensure code quality before committing.

## Shared Utilities

The framework includes shared utilities in `src/shared/utils/`:

- **retry**: Retry logic with exponential backoff
- **delay**: Promise-based delay functions
- **validators**: Type guards and validation functions
- **id**: ID and UUID generation

Example usage:

```typescript
import { retry, delay, generateId, isValidUrl } from './shared';

// Use retry logic
await retry(
  async () => {
    // Your async operation
  },
  {
    maxRetries: 3,
    delayMs: 1000,
    exponentialBackoff: true,
  }
);

// Generate unique IDs
const id = generateId('task');
```

## Worker System

Workers manage the execution of scraping tasks:

```typescript
import { ScraperWorker } from './workers';
import { MyAdapter } from './adapters';

const worker = new ScraperWorker('worker-1');

// Register adapters
const adapter = new MyAdapter({ name: 'my-adapter', enabled: true });
worker.registerAdapter(adapter);

// Start worker
await worker.start();

// Execute task
const task = {
  id: 'task-1',
  adapterName: 'my-adapter',
  params: {
    /* your params */
  },
  createdAt: new Date(),
};

const result = await worker.executeTask(task);

// Stop worker
await worker.stop();
```

## Best Practices

1. **Error Handling**: Always handle errors gracefully in adapters
2. **Validation**: Validate all scraped data before returning
3. **Logging**: Use the built-in logger for consistent logging
4. **Retry Logic**: Leverage the built-in retry mechanism
5. **Type Safety**: Use TypeScript types and interfaces
6. **Testing**: Write tests for all adapters and utilities
7. **Configuration**: Store sensitive data in environment variables
8. **Rate Limiting**: Respect rate limits when scraping

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Ensure all tests pass: `npm test`
4. Ensure code is properly formatted: `npm run format`
5. Ensure no linting errors: `npm run lint`
6. Commit your changes (pre-commit hooks will run)
7. Submit a pull request

## License

MIT
