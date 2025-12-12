# Adapters

This directory contains scraping adapters for various data sources.

## Creating a New Adapter

To create a new adapter:

1. Create a new directory under `src/adapters/` with your adapter name
2. Extend the `BaseAdapter` class
3. Implement the required methods:
   - `name`: Return the adapter's unique name
   - `executeScrape()`: Implement your scraping logic
   - `validate()`: Implement data validation logic

## Example

```typescript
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
    return [];
  }

  validate(data: unknown): boolean {
    // Implement validation logic here
    return true;
  }
}
```

## Best Practices

- Always handle errors gracefully
- Use the built-in retry mechanism from BaseAdapter
- Log important events using the logger
- Validate scraped data before returning
- Use the shared utilities from `@shared` for common operations
- Keep adapter-specific configuration in the AdapterConfig
