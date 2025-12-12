import { extractAnchors, stripTags } from '../utils/text.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/** @type {import('../types.js').SourceAdapter} */
export const freeJobAlertAdapter = {
  sourceId: 'freejobalert',
  parse(input) {
    if (!input.html) throw new Error('FreeJobAlert adapter requires html');

    const items = Array.from(input.html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).map((m) => m[1]);
    const jobs = [];

    for (const item of items) {
      const anchors = extractAnchors(item);
      const a = anchors[0];
      if (!a?.text) continue;

      const text = stripTags(item);
      const lastDateRaw = text.match(/Last\s*Date\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
      const closingDate = lastDateRaw ? parseDateToIso(lastDateRaw) : undefined;

      jobs.push(
        withId({
          sourceId: 'freejobalert',
          title: a.text,
          organization: undefined,
          location: 'India',
          closingDate,
          applyUrl: a.href,
          notificationUrl: a.href,
          category: 'government',
          description: text || undefined,
          raw: { item: text },
        })
      );
    }

    return jobs;
  },
};
