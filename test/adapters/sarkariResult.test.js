import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { parseJobs } from '../../src/engine/index.js';

const fixturesDir = path.join(process.cwd(), 'test', 'fixtures');

test('Sarkari Result adapter parses post list', () => {
  const html = fs.readFileSync(path.join(fixturesDir, 'sarkari-result.html'), 'utf8');

  const jobs = parseJobs('sarkari-result', {
    url: 'https://www.sarkariresult.com/latestjob/',
    html,
  });

  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].title, 'SSC CGL 2026 Online Form');
  assert.equal(jobs[0].closingDate, '2026-01-20');

  assert.equal(jobs[1].title, 'UPSC NDA 2026');
  assert.equal(jobs[1].closingDate, '2026-02-10');
});
