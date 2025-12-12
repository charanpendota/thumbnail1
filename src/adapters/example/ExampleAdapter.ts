import { BaseAdapter } from '../../core/base/BaseAdapter';
import { AdapterConfig, ScrapedData } from '../../core/interfaces/adapter.interface';
import { generateId, isObject, hasProperty } from '../../shared';

export class ExampleAdapter extends BaseAdapter {
  constructor(config: AdapterConfig) {
    super(config);
  }

  get name(): string {
    return 'example-adapter';
  }

  protected async executeScrape(params?: unknown): Promise<ScrapedData[]> {
    await this.delay(1000);

    const scrapedData: ScrapedData = {
      id: generateId('example'),
      source: this.name,
      timestamp: new Date(),
      data: {
        message: 'This is example scraped data',
        params,
      },
      metadata: {
        version: '1.0.0',
      },
    };

    return [scrapedData];
  }

  validate(data: unknown): boolean {
    if (!isObject(data)) {
      return false;
    }

    return (
      hasProperty(data, 'id') &&
      hasProperty(data, 'source') &&
      hasProperty(data, 'timestamp') &&
      hasProperty(data, 'data')
    );
  }
}
