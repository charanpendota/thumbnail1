import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('FreeJobAlert adapter parses list items', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'freejobalert.html'), 'utf8');

  const jobs = parseJobs('freejobalert', {
    url: 'https://www.freejobalert.com',
    html,
  });

  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].title, 'APPSC Group II Services');
  assert.equal(jobs[0].closingDate, '2026-01-31');
  assert.equal(jobs[1].title, 'TSPSC Group I');
  assert.equal(jobs[1].closingDate, '2026-01-15');
});
