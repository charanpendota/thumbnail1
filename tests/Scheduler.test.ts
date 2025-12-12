import { Scheduler } from '../src/core/Scheduler';
import { ProxyManager } from '../src/utils/ProxyManager';
import { Deduplicator } from '../src/utils/Deduplicator';
import { SourceAdapter, ScrapeJob, ScrapedData } from '../src/interfaces/SourceAdapter';

// Mock Adapter
class MockAdapter implements SourceAdapter {
  name: string = 'mock';
  prepare = jest.fn(async (job: ScrapeJob) => job);
  fetch = jest.fn(async (job: ScrapeJob) => "raw");
  parse = jest.fn(async (raw: any, job: ScrapeJob) => ({ value: "parsed" }));
  normalize = jest.fn(async (parsed: any, job: ScrapeJob) => ({ url: job.url, data: parsed, timestamp: 123 }));
  persist = jest.fn(async (data: ScrapedData, job: ScrapeJob) => {});
}

describe('Scheduler', () => {
  let scheduler: Scheduler;
  let proxyManager: ProxyManager;
  let deduplicator: Deduplicator;
  let adapter: MockAdapter;

  beforeEach(() => {
    proxyManager = new ProxyManager();
    deduplicator = new Deduplicator();
    scheduler = new Scheduler(proxyManager, deduplicator);
    adapter = new MockAdapter();
  });

  it('should run a job successfully', async () => {
    const job: ScrapeJob = { id: '1', url: 'http://example.com', source: 'test' };
    await scheduler.schedule(adapter, job);
    expect(adapter.persist).toHaveBeenCalled();
  });

  it('should retry failed jobs', async () => {
    const job: ScrapeJob = { id: '2', url: 'http://example.com', source: 'test' };
    adapter.fetch.mockRejectedValueOnce(new Error('Fail 1'))
                 .mockRejectedValueOnce(new Error('Fail 2'))
                 .mockResolvedValue('success');

    await scheduler.schedule(adapter, job);
    expect(adapter.fetch).toHaveBeenCalledTimes(3);
    expect(adapter.persist).toHaveBeenCalled();
  }, 10000);

  it('should fail after max retries', async () => {
    const job: ScrapeJob = { id: '3', url: 'http://example.com', source: 'test' };
    adapter.fetch.mockRejectedValue(new Error('Fail permanently'));

    await expect(scheduler.schedule(adapter, job)).rejects.toThrow('Fail permanently');
    expect(adapter.fetch).toHaveBeenCalledTimes(4); // Initial + 3 retries
  }, 15000);

  it('should rotate proxies', async () => {
    proxyManager.addProxy('http://proxy1');
    proxyManager.addProxy('http://proxy2');
    
    const job1: ScrapeJob = { id: 'p1', url: 'http://example.com', source: 'test' };
    const job2: ScrapeJob = { id: 'p2', url: 'http://example.com', source: 'test' };
    
    await scheduler.schedule(adapter, job1);
    await scheduler.schedule(adapter, job2);
    
    expect(adapter.prepare).toHaveBeenCalledTimes(2);
    
    const call1 = adapter.prepare.mock.calls[0][0];
    const call2 = adapter.prepare.mock.calls[1][0];
    
    expect(call1.context.proxy).toBeDefined();
    expect(call2.context.proxy).toBeDefined();
    expect(call1.context.proxy).not.toBe(call2.context.proxy);
  });

  it('should deduplicate results', async () => {
    const job1: ScrapeJob = { id: 'd1', url: 'http://example.com', source: 'test' };
    const job2: ScrapeJob = { id: 'd2', url: 'http://example.com', source: 'test' };
    
    // Both return same normalized data
    adapter.normalize.mockResolvedValue({ url: 'http://example.com', data: { value: 'same' }, timestamp: 123 });
    
    await scheduler.schedule(adapter, job1);
    await scheduler.schedule(adapter, job2);
    
    expect(adapter.persist).toHaveBeenCalledTimes(1);
  });
});
