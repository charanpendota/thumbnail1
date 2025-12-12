# Architecture Overview

## Project Structure

The scraping framework follows a modular monorepo structure with clear separation of concerns:

```
src/
├── core/                   # Core framework components
│   ├── config/            # Configuration management with dotenv
│   ├── logger/            # Centralized logging system
│   ├── interfaces/        # TypeScript interfaces and types
│   └── base/              # Abstract base classes
├── adapters/              # Scraping adapter implementations
│   └── example/           # Example adapter with tests
├── workers/               # Worker implementations for task execution
└── shared/                # Shared utilities and helpers
    └── utils/             # Common utility functions
```

## Core Components

### Configuration (`src/core/config/`)

- Environment-based configuration using dotenv
- Type-safe configuration objects
- Support for default values and validation
- Organized into logical sections (app, scraping)

### Logger (`src/core/logger/`)

- Centralized logging with log levels (ERROR, WARN, INFO, DEBUG)
- Timestamp and metadata support
- Configurable via environment variables

### Base Classes (`src/core/base/`)

#### BaseAdapter

Abstract base class for all scraping adapters providing:

- Built-in retry logic with exponential backoff
- Standardized scraping lifecycle (initialize, scrape, shutdown)
- Error handling and logging
- Configurable timeout and retry settings

#### BaseWorker

Abstract base class for workers providing:

- Adapter registration and management
- Task execution coordination
- Worker lifecycle management (start, stop)

### Interfaces (`src/core/interfaces/`)

Type definitions for:

- Adapter configurations and contracts
- Worker tasks and results
- Scraped data structures

## Shared Utilities (`src/shared/`)

Reusable utilities including:

- **retry**: Advanced retry logic with exponential backoff
- **delay**: Promise-based delay functions
- **validators**: Type guards and validation helpers
- **id**: Unique ID and UUID generation

## Adapters (`src/adapters/`)

Modular scraping adapters that:

- Extend BaseAdapter
- Implement source-specific scraping logic
- Validate scraped data
- Can be independently tested and deployed

## Workers (`src/workers/`)

Task execution workers that:

- Manage multiple adapters
- Execute scraping tasks
- Handle concurrent operations
- Provide isolation between tasks

## Development Workflow

### Adding a New Adapter

1. Create directory: `src/adapters/your-adapter/`
2. Implement adapter extending BaseAdapter
3. Add tests in `__tests__/` subdirectory
4. Export from `src/adapters/index.ts`
5. Register with a worker

### Configuration Management

1. Add environment variables to `.env.example`
2. Update `src/core/config/index.ts` if needed
3. Use type-safe config object throughout the application

### Testing Strategy

- Unit tests for utilities and adapters
- Integration tests for workers
- Test files co-located with source files
- Jest with ts-jest for TypeScript support

## Design Principles

1. **Modularity**: Each adapter is independent and self-contained
2. **Type Safety**: Full TypeScript support with strict type checking
3. **Extensibility**: Easy to add new adapters and workers
4. **Testability**: Comprehensive test coverage with isolated tests
5. **Configuration**: Environment-based with secure secret management
6. **Error Handling**: Graceful error handling with retry logic
7. **Logging**: Consistent logging throughout the application
8. **Code Quality**: ESLint, Prettier, and Husky for quality assurance

## Technology Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5+
- **Testing**: Jest with ts-jest
- **Linting**: ESLint with TypeScript support
- **Formatting**: Prettier
- **Git Hooks**: Husky
- **Configuration**: dotenv
- **Build**: TypeScript compiler (tsc)
