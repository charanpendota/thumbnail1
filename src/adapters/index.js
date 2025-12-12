import { tspscAdapter } from './tspsc.js';
import { appscAdapter } from './appsc.js';
import { sscAdapter } from './ssc.js';
import { upscAdapter } from './upsc.js';
import { sarkariResultAdapter } from './sarkariResult.js';
import { freeJobAlertAdapter } from './freeJobAlert.js';
import { indGovtJobsAdapter } from './indGovtJobs.js';
import { naukriAdapter } from './naukri.js';

/** @type {import('../types.js').SourceAdapter[]} */
export const adapters = [
  tspscAdapter,
  appscAdapter,
  sscAdapter,
  upscAdapter,
  sarkariResultAdapter,
  freeJobAlertAdapter,
  indGovtJobsAdapter,
  naukriAdapter,
];

/** @type {Record<string, import('../types.js').SourceAdapter>} */
export const adapterRegistry = Object.freeze(Object.fromEntries(adapters.map((a) => [a.sourceId, a])));

export function getAdapter(sourceId) {
  return adapterRegistry[sourceId];
}
