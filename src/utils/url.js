/**
 * @param {string} base
 * @param {string} href
 */
export function toAbsoluteUrl(base, href) {
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}
