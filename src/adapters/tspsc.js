import { extractAnchors, normalizeWhitespace } from '../utils/text.js';
import { toAbsoluteUrl } from '../utils/url.js';
import { extractTextFromPdf } from '../utils/pdf.js';
import { parseDateToIso } from '../utils/date.js';
import { withId } from '../utils/job.js';

/**
 * @param {string} text
 */
function parseNotification(text) {
  const closingRaw = text.match(/Last\s*date\s*(?:to\s*apply)?\s*[:\-]?\s*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)?.[1];
  const closingDate = closingRaw ? parseDateToIso(closingRaw) : undefined;

  const applyUrl = text.match(/Apply\s*(?:Online)?\s*[:\-]?\s*(https?:\/\/\S+)/i)?.[1];
  const title =
    text.match(/(?:Notification|Recruitment)\s*[:\-]\s*(.+)/i)?.[1] ??
    text.match(/Recruitment\s*for\s*(.+)/i)?.[1];

  return {
    closingDate,
    applyUrl,
    title: title ? normalizeWhitespace(title) : undefined,
  };
}

/** @type {import('../types.js').SourceAdapter} */
export const tspscAdapter = {
  sourceId: 'tspsc',
  parse(input) {
    if (!input.html) throw new Error('TSPSC adapter requires html');

    const anchors = extractAnchors(input.html)
      .filter((a) => a.href.toLowerCase().includes('.pdf'))
      .map((a) => ({
        href: toAbsoluteUrl(input.url, a.href),
        text: a.text,
        rawHref: a.href,
      }));

    const jobs = [];

    for (const a of anchors) {
      const pdf = input.linkedPdfs?.[a.href] ?? input.linkedPdfs?.[a.rawHref];
      const pdfText = pdf ? extractTextFromPdf(pdf) : '';
      const parsed = pdfText ? parseNotification(pdfText) : { closingDate: undefined, applyUrl: undefined, title: undefined };

      const title = parsed.title ?? a.text;
      if (!title) continue;

      jobs.push(
        withId({
          sourceId: 'tspsc',
          title,
          organization: 'TSPSC',
          location: 'Telangana',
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
