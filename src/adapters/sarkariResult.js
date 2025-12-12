import { extractAnchors, stripTags } from '../utils/text.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/** @type {import('../types.js').SourceAdapter} */
export const sarkariResultAdapter = {
  sourceId: 'sarkari-result',
  parse(input) {
    if (!input.html) throw new Error('Sarkari Result adapter requires html');

    const blocks = Array.from(input.html.matchAll(/<div\s+class="post"[^>]*>([\s\S]*?)<\/div>/gi)).map((m) => m[1]);
    const jobs = [];

    for (const block of blocks) {
      const anchors = extractAnchors(block);
      const a = anchors[0];
      if (!a?.text) continue;

      const text = stripTags(block);
      const lastDateRaw = text.match(/Last\s*Date\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
      const closingDate = lastDateRaw ? parseDateToIso(lastDateRaw) : undefined;

      jobs.push(
        withId({
          sourceId: 'sarkari-result',
          title: a.text,
          organization: undefined,
          location: 'India',
          closingDate,
          applyUrl: a.href,
          notificationUrl: a.href,
          category: 'government',
          description: text || undefined,
          raw: { block: text },
        })
      );
    }

    return jobs;
  },
};
