import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('Naukri adapter parses API JSON payload', () => {
  const json = JSON.parse(fs.readFileSync(path.join(fixturesDir, 'naukri.json'), 'utf8'));

  const jobs = parseJobs('naukri', {
    url: 'https://www.naukri.com/api/search',
    json,
  });

  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].title, 'Software Engineer');
  assert.equal(jobs[0].organization, 'Acme Corp');
  assert.equal(jobs[0].postedAt, '2025-12-01');

  assert.equal(jobs[1].title, 'Data Analyst');
  assert.equal(jobs[1].organization, 'DataWorks');
  assert.equal(jobs[1].postedAt, '2025-12-01');
});
