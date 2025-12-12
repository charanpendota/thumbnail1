import crypto from 'node:crypto';

/**
 * @param {string} s
 */
export function stableId(s) {
  return crypto.createHash('sha256').update(s).digest('hex').slice(0, 24);
}

/**
 * @param {import('../types.js').NormalizedJob} job
 */
export function withId(job) {
  const base = [job.sourceId, job.title, job.applyUrl ?? '', job.notificationUrl ?? '', job.closingDate ?? ''].join('|');
  return { ...job, id: stableId(base) };
}
