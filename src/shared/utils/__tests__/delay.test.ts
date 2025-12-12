import { delay, delayRandom } from '../delay';

describe('delay', () => {
  it('should delay for specified milliseconds', async () => {
    const start = Date.now();
    await delay(100);
    const duration = Date.now() - start;
    expect(duration).toBeGreaterThanOrEqual(95);
  });

  it('should resolve immediately for 0ms delay', async () => {
    const start = Date.now();
    await delay(0);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(50);
  });
});

describe('delayRandom', () => {
  it('should delay within the specified range', async () => {
    const start = Date.now();
    await delayRandom(50, 100);
    const duration = Date.now() - start;
    expect(duration).toBeGreaterThanOrEqual(45);
    expect(duration).toBeLessThanOrEqual(150);
  });
});
