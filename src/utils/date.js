/**
 * @param {string} s
 */
export function parseDateToIso(s) {
  const raw = s.trim();

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const dmySlash = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmySlash) return `${dmySlash[3]}-${pad2(dmySlash[2])}-${pad2(dmySlash[1])}`;

  const dmyDash = raw.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dmyDash) return `${dmyDash[3]}-${pad2(dmyDash[2])}-${pad2(dmyDash[1])}`;

  const dMonY = raw.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/);
  if (dMonY) {
    const month = monthToNumber(dMonY[2]);
    if (month) return `${dMonY[3]}-${month}-${pad2(dMonY[1])}`;
  }

  return undefined;
}

/**
 * @param {string} n
 */
function pad2(n) {
  return n.toString().padStart(2, '0');
}

/**
 * @param {string} m
 */
function monthToNumber(m) {
  const mm = m.toLowerCase();
  const map = {
    jan: '01',
    january: '01',
    feb: '02',
    february: '02',
    mar: '03',
    march: '03',
    apr: '04',
    april: '04',
    may: '05',
    jun: '06',
    june: '06',
    jul: '07',
    july: '07',
    aug: '08',
    august: '08',
    sep: '09',
    sept: '09',
    september: '09',
    oct: '10',
    october: '10',
    nov: '11',
    november: '11',
    dec: '12',
    december: '12',
  };
  return map[mm];
}
