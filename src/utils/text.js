/**
 * @param {string} s
 */
export function normalizeWhitespace(s) {
  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Very small entity decoder (enough for fixtures + most govt sites).
 * @param {string} s
 */
export function decodeHtmlEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/**
 * @param {string} html
 */
export function stripTags(html) {
  return normalizeWhitespace(decodeHtmlEntities(html.replace(/<[^>]*>/g, ' ')));
}

/**
 * @param {string} html
 * @returns {{ href: string, text: string }[]}
 */
export function extractAnchors(html) {
  const anchors = [];
  const re = /<a\s+[^>]*href\s*=\s*"([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(re)) {
    anchors.push({ href: m[1], text: stripTags(m[2]) });
  }
  return anchors;
}
