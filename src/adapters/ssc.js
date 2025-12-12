import { extractAnchors, stripTags } from '../utils/text.js';
import { toAbsoluteUrl } from '../utils/url.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/** @type {import('../types.js').SourceAdapter} */
export const sscAdapter = {
  sourceId: 'ssc',
  parse(input) {
    if (!input.html) throw new Error('SSC adapter requires html');

    const blocks = Array.from(input.html.matchAll(/<div\s+class="notice"[^>]*>([\s\S]*?)<\/div>/gi)).map((m) => m[1]);
    const jobs = [];

    for (const block of blocks) {
      const anchors = extractAnchors(block);
      const primary = anchors[0];
      if (!primary?.text) continue;

      const lastDateRaw = stripTags(block).match(/Last\s*Date\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
      const closingDate = lastDateRaw ? parseDateToIso(lastDateRaw) : undefined;

      const applyHref = anchors.find((a) => /apply/i.test(a.text))?.href ?? primary.href;

      const applyUrl = toAbsoluteUrl(input.url, applyHref);
      const notificationUrl = toAbsoluteUrl(input.url, primary.href);

      jobs.push(
        withId({
          sourceId: 'ssc',
          title: primary.text,
          organization: 'SSC',
          location: 'India',
          closingDate,
          applyUrl,
          notificationUrl,
          category: 'government',
          description: stripTags(block) || undefined,
          raw: { block: stripTags(block) },
        })
      );
    }

    return jobs;
  },
};
