import { extractAnchors, stripTags } from '../utils/text.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/** @type {import('../types.js').SourceAdapter} */
export const indGovtJobsAdapter = {
  sourceId: 'indgovtjobs',
  parse(input) {
    if (!input.html) throw new Error('IndGovtJobs adapter requires html');

    const rows = Array.from(input.html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)).map((m) => m[1]);
    const jobs = [];

    for (const row of rows) {
      const anchors = extractAnchors(row);
      const a = anchors[0];
      if (!a?.text) continue;

      const text = stripTags(row);
      const lastDateRaw = text.match(/(?:Last\s*Date|Last\s*date)\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
      const closingDate = lastDateRaw ? parseDateToIso(lastDateRaw) : undefined;

      jobs.push(
        withId({
          sourceId: 'indgovtjobs',
          title: a.text,
          organization: undefined,
          location: 'India',
          closingDate,
          applyUrl: a.href,
          notificationUrl: a.href,
          category: 'government',
          description: text || undefined,
          raw: { row: text },
        })
      );
    }

    return jobs;
  },
};
