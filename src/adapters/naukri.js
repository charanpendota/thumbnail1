import { withId } from '../utils/job.js';
import { parseDateToIso } from '../utils/date.js';

/** @type {import('../types.js').SourceAdapter} */
export const naukriAdapter = {
  sourceId: 'naukri',
  parse(input) {
    if (!input.json || typeof input.json !== 'object') throw new Error('Naukri adapter requires json');

    // @ts-ignore - runtime structure
    const jobs = Array.isArray(input.json.jobs) ? input.json.jobs : [];

    return jobs
      .filter((j) => j && typeof j === 'object')
      .map((j) => {
        // @ts-ignore
        const title = String(j.title ?? '').trim();
        if (!title) return null;

        // @ts-ignore
        const postedAt = typeof j.postedAt === 'string' ? parseDateToIso(j.postedAt) ?? j.postedAt : undefined;

        return withId({
          sourceId: 'naukri',
          title,
          // @ts-ignore
          organization: j.company ? String(j.company) : undefined,
          // @ts-ignore
          location: j.location ? String(j.location) : undefined,
          postedAt,
          // @ts-ignore
          applyUrl: j.applyUrl ? String(j.applyUrl) : undefined,
          // @ts-ignore
          notificationUrl: j.url ? String(j.url) : (j.applyUrl ? String(j.applyUrl) : undefined),
          category: 'private',
          description: undefined,
          raw: j,
        });
      })
      .filter(Boolean);
  },
};
