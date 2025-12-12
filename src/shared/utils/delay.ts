export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function delayRandom(minMs: number, maxMs: number): Promise<void> {
  const randomDelay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return delay(randomDelay);
}
