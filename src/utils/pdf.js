/**
 * Minimal PDF text extraction for fixtures and many govt notification PDFs where
 * text is stored as literal strings ( ... ) inside content streams.
 *
 * This intentionally does not try to be a full PDF parser.
 * @param {Buffer} buffer
 */
export function extractTextFromPdf(buffer) {
  const s = buffer.toString('latin1');
  const chunks = [];

  let inString = false;
  let depth = 0;
  let current = '';

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];

    if (!inString) {
      if (ch === '(') {
        inString = true;
        depth = 1;
        current = '';
      }
      continue;
    }

    if (ch === '\\') {
      const next = s[i + 1];
      if (next) {
        current += next;
        i += 1;
      }
      continue;
    }

    if (ch === '(') {
      depth += 1;
      current += ch;
      continue;
    }

    if (ch === ')') {
      depth -= 1;
      if (depth === 0) {
        inString = false;
        const cleaned = current.replace(/\s+/g, ' ').trim();
        if (cleaned) chunks.push(cleaned);
        current = '';
      } else {
        current += ch;
      }
      continue;
    }

    current += ch;
  }

  return chunks.join('\n');
}
