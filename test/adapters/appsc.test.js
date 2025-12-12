import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('APPSC adapter parses notification PDFs', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'appsc.html'), 'utf8');
  const pdf = fs.readFileSync(path.join(fixturesDir, 'appsc-group2.pdf'));

  const baseUrl = 'https://psc.ap.gov.in/notifications';
  const jobs = parseJobs('appsc', {
    url: baseUrl,
    html,
    linkedPdfs: {
      '/notifications/appsc-group2.pdf': pdf,
    },
  });

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].sourceId, 'appsc');
  assert.equal(jobs[0].organization, 'APPSC');
  assert.equal(jobs[0].location, 'Andhra Pradesh');
  assert.equal(jobs[0].closingDate, '2026-01-31');
  assert.equal(jobs[0].applyUrl, 'https://psc.ap.gov.in/apply/group2');
});
