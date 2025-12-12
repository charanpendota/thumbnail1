import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('UPSC adapter parses linked notification PDF into normalized jobs', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'upsc.html'), 'utf8');
  const pdf = fs.readFileSync(path.join(fixturesDir, 'upsc-cds-2026.pdf'));

  const baseUrl = 'https://upsc.gov.in/notifications';
  const jobs = parseJobs('upsc', {
    url: baseUrl,
    html,
    linkedPdfs: {
      '/notifications/cds-2026.pdf': pdf,
    },
  });

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].sourceId, 'upsc');
  assert.equal(jobs[0].organization, 'UPSC');
  assert.equal(jobs[0].closingDate, '2026-01-09');
  assert.equal(jobs[0].applyUrl, 'https://upsconline.nic.in');
});
