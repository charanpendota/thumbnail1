import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('TSPSC adapter parses linked notification PDFs into normalized jobs', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'tspsc.html'), 'utf8');
  const group1 = fs.readFileSync(path.join(fixturesDir, 'tspsc-group1.pdf'));
  const dao = fs.readFileSync(path.join(fixturesDir, 'tspsc-dao.pdf'));

  const baseUrl = 'https://www.tspsc.gov.in/notifications';
  const jobs = parseJobs('tspsc', {
    url: baseUrl,
    html,
    linkedPdfs: {
      '/notifications/tspsc-group1.pdf': group1,
      'https://www.tspsc.gov.in/notifications/tspsc-dao.pdf': dao,
    },
  });

  assert.equal(jobs.length, 2);

  const [j1, j2] = jobs;
  assert.equal(j1.sourceId, 'tspsc');
  assert.equal(j1.organization, 'TSPSC');
  assert.equal(j1.location, 'Telangana');
  assert.equal(j1.closingDate, '2026-01-15');
  assert.equal(j1.applyUrl, 'https://www.tspsc.gov.in/apply/group1');
  assert.ok(j1.notificationUrl?.endsWith('tspsc-group1.pdf'));
  assert.ok(j1.description?.includes('TSPSC Group I Services Recruitment 2026'));

  assert.equal(j2.closingDate, '2026-01-22');
  assert.equal(j2.applyUrl, 'https://www.tspsc.gov.in/apply/dao');
});
