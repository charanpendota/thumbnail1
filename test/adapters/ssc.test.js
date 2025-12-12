import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('SSC adapter parses notice list', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'ssc.html'), 'utf8');

  const jobs = parseJobs('ssc', {
    url: 'https://ssc.nic.in/notices',
    html,
  });

  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].title, 'SSC CHSL 2026');
  assert.equal(jobs[0].closingDate, '2026-01-25');
  assert.equal(jobs[0].applyUrl, 'https://ssc.nic.in/apply/chsl');

  assert.equal(jobs[1].title, 'SSC CGL 2026');
  assert.equal(jobs[1].closingDate, '2026-02-10');
  assert.equal(jobs[1].applyUrl, 'https://ssc.nic.in/apply/cgl');
});
