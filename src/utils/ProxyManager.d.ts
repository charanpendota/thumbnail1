export declare class ProxyManager {
    private proxies;
    private currentIndex;
    constructor(proxies?: string[]);
    addProxy(proxy: string): void;
    getNextProxy(): string | null;
    getProxies(): string[];
}
//# sourceMappingURL=ProxyManager.d.ts.map