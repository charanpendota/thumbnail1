import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('IndGovtJobs adapter parses table rows', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'indgovtjobs.html'), 'utf8');

  const jobs = parseJobs('indgovtjobs', {
    url: 'https://www.indgovtjobs.in',
    html,
  });

  // header row is ignored due to missing anchor
  assert.equal(jobs.length, 2);

  assert.equal(jobs[0].title, 'Railway Apprentice 2026');
  assert.equal(jobs[0].closingDate, '2026-02-05');

  assert.equal(jobs[1].title, 'Bank PO 2026');
  assert.equal(jobs[1].closingDate, '2026-01-18');
});
