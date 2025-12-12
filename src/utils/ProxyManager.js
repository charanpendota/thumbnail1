"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProxyManager = void 0;
class ProxyManager {
    proxies = [];
    currentIndex = 0;
    constructor(proxies = []) {
        this.proxies = proxies;
    }
    addProxy(proxy) {
        this.proxies.push(proxy);
    }
    getNextProxy() {
        if (this.proxies.length === 0) {
            return null;
        }
        const proxy = this.proxies[this.currentIndex];
        this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
        return proxy;
    }
    getProxies() {
        return this.proxies;
    }
}
exports.ProxyManager = ProxyManager;
//# sourceMappingURL=ProxyManager.js.map