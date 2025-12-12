import crypto from 'crypto';

export class Deduplicator {
  private seenHashes: Set<string> = new Set();

  generateHash(data: any): string {
    const str = JSON.stringify(data);
    return crypto.createHash('sha256').update(str).digest('hex');
  }

  isDuplicate(data: any): boolean {
    const hash = this.generateHash(data);
    return this.seenHashes.has(hash);
  }

  add(data: any): void {
    const hash = this.generateHash(data);
    this.seenHashes.add(hash);
  }
}
