/**
 * Computes the next run time given a last run time and a cadence (in hours).
 * Adds a small deterministic jitter to avoid thundering herds.
 *
 * @param {Date} lastRunAt
 * @param {number} cadenceHours
 * @param {{ jitterMinutes?: number }} [opts]
 */
export function nextRunAt(lastRunAt, cadenceHours, opts = {}) {
  const jitterMinutes = opts.jitterMinutes ?? 15;
  const baseMs = cadenceHours * 60 * 60 * 1000;

  const jitterMs = jitterMinutes * 60 * 1000;
  const seed = Math.floor(lastRunAt.getTime() / baseMs);
  const pseudo = (seed * 9301 + 49297) % 233280;
  const jitter = Math.floor((pseudo / 233280) * jitterMs);

  return new Date(lastRunAt.getTime() + baseMs + jitter);
}
