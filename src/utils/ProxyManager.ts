export class ProxyManager {
  private proxies: string[] = [];
  private currentIndex: number = 0;

  constructor(proxies: string[] = []) {
    this.proxies = proxies;
  }

  addProxy(proxy: string) {
    this.proxies.push(proxy);
  }

  getNextProxy(): string | null {
    if (this.proxies.length === 0) {
      return null;
    }
    const proxy = this.proxies[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
    return proxy;
  }

  getProxies(): string[] {
      return this.proxies;
  }
}
