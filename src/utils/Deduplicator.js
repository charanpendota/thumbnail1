"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Deduplicator = void 0;
const crypto_1 = __importDefault(require("crypto"));
class Deduplicator {
    seenHashes = new Set();
    generateHash(data) {
        const str = JSON.stringify(data);
        return crypto_1.default.createHash('sha256').update(str).digest('hex');
    }
    isDuplicate(data) {
        const hash = this.generateHash(data);
        return this.seenHashes.has(hash);
    }
    add(data) {
        const hash = this.generateHash(data);
        this.seenHashes.add(hash);
    }
}
exports.Deduplicator = Deduplicator;
//# sourceMappingURL=Deduplicator.js.map