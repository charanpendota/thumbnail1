/**
 * This repo intentionally uses plain JS (ESM) + JSDoc types to keep the runtime
 * dependency-free while still keeping adapters/registry strongly structured.
 */

/** @type {const} */
export const ScrapeMethod = Object.freeze({
  STATIC: 'static',
  DYNAMIC: 'dynamic',
  API: 'api',
});

/** @type {const} */
export const SourceTier = Object.freeze({
  TIER_1: 1,
  TIER_2: 2,
  TIER_3: 3,
  TIER_4: 4,
});

/**
 * @typedef {typeof ScrapeMethod[keyof typeof ScrapeMethod]} ScrapeMethod
 */

/**
 * @typedef {typeof SourceTier[keyof typeof SourceTier]} SourceTier
 */

/**
 * @typedef {Object} SourceMeta
 * @property {string} id
 * @property {string} name
 * @property {string} homepageUrl
 * @property {SourceTier} tier
 * @property {string} category
 * @property {ScrapeMethod} method
 * @property {number} cadenceHours
 */

/**
 * @typedef {Object} NormalizedJob
 * @property {string} id
 * @property {string} sourceId
 * @property {string} title
 * @property {string | undefined} organization
 * @property {string | undefined} location
 * @property {string | undefined} postedAt
 * @property {string | undefined} closingDate
 * @property {string | undefined} category
 * @property {string | undefined} applyUrl
 * @property {string | undefined} notificationUrl
 * @property {string | undefined} description
 * @property {unknown} [raw]
 */

/**
 * @typedef {Object} AdapterInput
 * @property {string} url
 * @property {string | undefined} html
 * @property {unknown | undefined} json
 * @property {Record<string, Buffer> | undefined} linkedPdfs
 */

/**
 * @typedef {Object} SourceAdapter
 * @property {string} sourceId
 * @property {(input: AdapterInput) => NormalizedJob[]} parse
 */
