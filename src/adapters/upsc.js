import { extractAnchors, normalizeWhitespace } from '../utils/text.js';
import { toAbsoluteUrl } from '../utils/url.js';
import { extractTextFromPdf } from '../utils/pdf.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/**
 * @param {string} text
 */
function parseNotification(text) {
  const closingRaw = text.match(/(?:Last\s*date|Closing\s*date)\s*(?:for\s*receipt\s*of\s*applications)?\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
  const closingDate = closingRaw ? parseDateToIso(closingRaw) : undefined;

  const applyUrl = text.match(/Apply\s*(?:Online)?\s*[:\-]?\s*(https?:\/\/\S+)/i)?.[1];
  const title = text.match(/(?:Notification)\s*[:\-]\s*(.+)/i)?.[1];

  return {
    closingDate,
    applyUrl,
    title: title ? normalizeWhitespace(title) : undefined,
  };
}

/** @type {import('../types.js').SourceAdapter} */
export const upscAdapter = {
  sourceId: 'upsc',
  parse(input) {
    if (!input.html) throw new Error('UPSC adapter requires html');

    const anchors = extractAnchors(input.html)
      .filter((a) => a.href.toLowerCase().includes('.pdf'))
      .map((a) => ({ href: toAbsoluteUrl(input.url, a.href), text: a.text, rawHref: a.href }));

    const jobs = [];

    for (const a of anchors) {
      const pdf = input.linkedPdfs?.[a.href] ?? input.linkedPdfs?.[a.rawHref];
      const pdfText = pdf ? extractTextFromPdf(pdf) : '';
      const parsed = pdfText ? parseNotification(pdfText) : { closingDate: undefined, applyUrl: undefined, title: undefined };

      const title = parsed.title ?? a.text;
      if (!title) continue;

      jobs.push(
        withId({
          sourceId: 'upsc',
          title,
          organization: 'UPSC',
          location: 'India',
          closingDate: parsed.closingDate,
          applyUrl: parsed.applyUrl ?? a.href,
          notificationUrl: a.href,
          category: 'government',
          description: pdfText || undefined,
          raw: { anchorText: a.text },
        })
      );
    }

    return jobs;
  },
};
