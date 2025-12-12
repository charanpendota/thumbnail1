import { getAdapter } from '../adapters/index.js';
import { getSourceMeta } from '../sources/registry.js';

/**
 * @param {string} sourceId
 * @param {import('../types.js').AdapterInput} input
 */
export function parseJobs(sourceId, input) {
  const source = getSourceMeta(sourceId);
  if (!source) throw new Error(`Unknown source: ${sourceId}`);

  const adapter = getAdapter(sourceId);
  if (!adapter) throw new Error(`No adapter registered for source: ${sourceId}`);

  return adapter.parse(input);
}
