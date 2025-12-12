# Contributing Guide

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Install dependencies: `npm install`
4. Create a feature branch: `git checkout -b feature/your-feature-name`

## Development Setup

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Environment Setup

1. Copy `.env.example` to `.env`
2. Configure environment variables as needed
3. Run `npm install` to install dependencies

## Code Standards

### TypeScript

- Use strict TypeScript settings
- Avoid `any` types when possible
- Define interfaces for complex objects
- Use type guards for runtime validation

### Naming Conventions

- **Files**: PascalCase for classes (`ExampleAdapter.ts`), camelCase for utilities
- **Classes**: PascalCase (`ExampleAdapter`)
- **Interfaces**: PascalCase with `I` prefix (`IAdapter`)
- **Functions/Variables**: camelCase
- **Constants**: UPPER_SNAKE_CASE

### Project Structure

- Place adapters in `src/adapters/[adapter-name]/`
- Place tests in `__tests__/` subdirectories
- Export all public APIs through `index.ts` files
- Keep utilities in `src/shared/utils/`

## Testing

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

- Write tests for all new features
- Aim for high test coverage (>80%)
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Mock external dependencies

Example:

```typescript
describe('MyAdapter', () => {
  let adapter: MyAdapter;

  beforeEach(() => {
    adapter = new MyAdapter({ name: 'test', enabled: true });
  });

  afterEach(async () => {
    await adapter.shutdown();
  });

  it('should scrape data successfully', async () => {
    const result = await adapter.scrape();
    expect(result.success).toBe(true);
  });
});
```

## Code Quality

### Before Committing

Run these checks before committing:

```bash
npm run typecheck    # Type checking
npm run lint         # Linting
npm run format:check # Formatting
npm test             # Tests
```

Or use the fix commands:

```bash
npm run lint:fix     # Auto-fix linting issues
npm run format       # Auto-format code
```

### Git Hooks

Husky runs pre-commit hooks that will:

1. Run type checking
2. Run linting
3. Run tests

Make sure all checks pass before committing.

## Pull Request Process

1. Update documentation if needed
2. Add tests for new features
3. Ensure all tests pass
4. Ensure no linting errors
5. Update CHANGELOG.md if applicable
6. Submit PR with clear description

### PR Title Format

- `feat: Add new adapter for XYZ`
- `fix: Resolve retry logic issue`
- `docs: Update README with new examples`
- `test: Add tests for retry utility`
- `refactor: Improve config loading`
- `chore: Update dependencies`

## Adding a New Adapter

1. Create a new directory: `src/adapters/my-adapter/`

2. Create your adapter class:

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
    // Implement scraping logic
    return [];
  }

  validate(data: unknown): boolean {
    // Implement validation
    return true;
  }
}
```

3. Create tests:

```typescript
// src/adapters/my-adapter/__tests__/MyAdapter.test.ts
import { MyAdapter } from '../MyAdapter';

describe('MyAdapter', () => {
  // Add tests
});
```

4. Export your adapter:

```typescript
// src/adapters/my-adapter/index.ts
export * from './MyAdapter';
```

5. Update the main adapters index:

```typescript
// src/adapters/index.ts
export * from './my-adapter';
```

## Environment Variables

When adding new configuration:

1. Add to `.env.example` with documentation
2. Update `src/core/config/index.ts` if needed
3. Document in README.md

## Debugging

### Enable Debug Logging

Set `LOG_LEVEL=debug` in your `.env` file.

### Using the Logger

```typescript
import { logger } from './core';

logger.debug('Debug message', { metadata });
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message', { error });
```

## Common Issues

### Tests Failing

- Ensure `.env` is set up correctly
- Check that all dependencies are installed
- Run `npm run build` to ensure TypeScript compiles

### Linting Errors

- Run `npm run lint:fix` to auto-fix
- Check `.eslintrc.json` for rules
- Use ESLint disable comments sparingly

### Type Errors

- Run `npm run typecheck` to see all type errors
- Ensure interfaces are properly defined
- Avoid using `any` type

## Questions?

If you have questions about contributing:

1. Check existing documentation
2. Look at existing adapters for examples
3. Open an issue for discussion
4. Ask in pull request comments

Thank you for contributing!
