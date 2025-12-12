import { ExampleAdapter } from '../ExampleAdapter';

describe('ExampleAdapter', () => {
  let adapter: ExampleAdapter;

  beforeEach(() => {
    adapter = new ExampleAdapter({
      name: 'example-adapter',
      enabled: true,
    });
  });

  afterEach(async () => {
    await adapter.shutdown();
  });

  describe('name', () => {
    it('should return the adapter name', () => {
      expect(adapter.name).toBe('example-adapter');
    });
  });

  describe('scrape', () => {
    it('should successfully scrape data', async () => {
      const result = await adapter.scrape({ test: 'param' });

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.length).toBeGreaterThan(0);
      expect(result.duration).toBeGreaterThan(0);
    });

    it('should include params in scraped data', async () => {
      const params = { test: 'value' };
      const result = await adapter.scrape(params);

      expect(result.success).toBe(true);
      const data = result.data?.[0];
      expect(data).toBeDefined();
      expect(data?.source).toBe('example-adapter');
    });
  });

  describe('validate', () => {
    it('should return true for valid data', () => {
      const validData = {
        id: 'test-id',
        source: 'test',
        timestamp: new Date(),
        data: {},
      };

      expect(adapter.validate(validData)).toBe(true);
    });

    it('should return false for invalid data', () => {
      expect(adapter.validate(null)).toBe(false);
      expect(adapter.validate(undefined)).toBe(false);
      expect(adapter.validate('string')).toBe(false);
      expect(adapter.validate({})).toBe(false);
    });
  });
});
