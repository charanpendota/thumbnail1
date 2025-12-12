import test from 'node:test';
import assert from 'node:assert/strict';

import { allSources, validateRegistry } from '../src/sources/registry.js';

test('source registry has >= 200 sources, unique ids, and valid strategy metadata', () => {
  validateRegistry();
  assert.ok(allSources.length >= 200);
});
