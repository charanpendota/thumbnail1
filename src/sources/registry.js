import { ScrapeMethod, SourceTier } from '../types.js';

/** @type {import('../types.js').SourceMeta[]} */
const firstWave = [
  {
    id: 'tspsc',
    name: 'Telangana State Public Service Commission (TSPSC)',
    homepageUrl: 'https://www.tspsc.gov.in',
    tier: SourceTier.TIER_2,
    category: 'public_service_commission',
    method: ScrapeMethod.STATIC,
    cadenceHours: 8,
  },
  {
    id: 'appsc',
    name: 'Andhra Pradesh Public Service Commission (APPSC)',
    homepageUrl: 'https://psc.ap.gov.in',
    tier: SourceTier.TIER_2,
    category: 'public_service_commission',
    method: ScrapeMethod.STATIC,
    cadenceHours: 8,
  },
  {
    id: 'ssc',
    name: 'Staff Selection Commission (SSC)',
    homepageUrl: 'https://ssc.nic.in',
    tier: SourceTier.TIER_2,
    category: 'central_exam',
    method: ScrapeMethod.STATIC,
    cadenceHours: 6,
  },
  {
    id: 'upsc',
    name: 'Union Public Service Commission (UPSC)',
    homepageUrl: 'https://upsc.gov.in',
    tier: SourceTier.TIER_2,
    category: 'central_exam',
    method: ScrapeMethod.STATIC,
    cadenceHours: 6,
  },
  {
    id: 'sarkari-result',
    name: 'Sarkari Result',
    homepageUrl: 'https://www.sarkariresult.com',
    tier: SourceTier.TIER_3,
    category: 'job_aggregator',
    method: ScrapeMethod.STATIC,
    cadenceHours: 6,
  },
  {
    id: 'freejobalert',
    name: 'FreeJobAlert',
    homepageUrl: 'https://www.freejobalert.com',
    tier: SourceTier.TIER_3,
    category: 'job_aggregator',
    method: ScrapeMethod.STATIC,
    cadenceHours: 6,
  },
  {
    id: 'indgovtjobs',
    name: 'IndGovtJobs',
    homepageUrl: 'https://www.indgovtjobs.in',
    tier: SourceTier.TIER_3,
    category: 'job_aggregator',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
  {
    id: 'naukri',
    name: 'Naukri.com',
    homepageUrl: 'https://www.naukri.com',
    tier: SourceTier.TIER_3,
    category: 'private_job_board',
    method: ScrapeMethod.API,
    cadenceHours: 12,
  },
];

const regions = [
  { id: 'an', name: 'Andaman and Nicobar Islands' },
  { id: 'ap', name: 'Andhra Pradesh' },
  { id: 'ar', name: 'Arunachal Pradesh' },
  { id: 'as', name: 'Assam' },
  { id: 'br', name: 'Bihar' },
  { id: 'ch', name: 'Chandigarh' },
  { id: 'ct', name: 'Chhattisgarh' },
  { id: 'dd', name: 'Dadra and Nagar Haveli and Daman and Diu' },
  { id: 'dl', name: 'Delhi' },
  { id: 'ga', name: 'Goa' },
  { id: 'gj', name: 'Gujarat' },
  { id: 'hr', name: 'Haryana' },
  { id: 'hp', name: 'Himachal Pradesh' },
  { id: 'jh', name: 'Jharkhand' },
  { id: 'jk', name: 'Jammu and Kashmir' },
  { id: 'ka', name: 'Karnataka' },
  { id: 'kl', name: 'Kerala' },
  { id: 'la', name: 'Ladakh' },
  { id: 'ld', name: 'Lakshadweep' },
  { id: 'mh', name: 'Maharashtra' },
  { id: 'ml', name: 'Meghalaya' },
  { id: 'mn', name: 'Manipur' },
  { id: 'mp', name: 'Madhya Pradesh' },
  { id: 'mz', name: 'Mizoram' },
  { id: 'nl', name: 'Nagaland' },
  { id: 'or', name: 'Odisha' },
  { id: 'pb', name: 'Punjab' },
  { id: 'py', name: 'Puducherry' },
  { id: 'rj', name: 'Rajasthan' },
  { id: 'sk', name: 'Sikkim' },
  { id: 'tn', name: 'Tamil Nadu' },
  { id: 'tr', name: 'Tripura' },
  { id: 'ts', name: 'Telangana' },
  { id: 'uk', name: 'Uttarakhand' },
  { id: 'up', name: 'Uttar Pradesh' },
  { id: 'wb', name: 'West Bengal' },
];

/** @type {import('../types.js').SourceMeta[]} */
const generatedRegionalSources = regions.flatMap((r) => {
  const base = `https://example.invalid/${r.id}`;
  return [
    {
      id: `${r.id}-psc`,
      name: `${r.name} Public Service Commission`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'public_service_commission',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
    {
      id: `${r.id}-recruitment-board`,
      name: `${r.name} Recruitment Board`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'state_recruitment_board',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
    {
      id: `${r.id}-police`,
      name: `${r.name} Police Recruitment`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'police_recruitment',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
    {
      id: `${r.id}-high-court`,
      name: `${r.name} High Court Jobs`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'judiciary',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
    {
      id: `${r.id}-health`,
      name: `${r.name} Health Department Jobs`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'health',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
    {
      id: `${r.id}-education`,
      name: `${r.name} Education Department Jobs`,
      homepageUrl: base,
      tier: SourceTier.TIER_4,
      category: 'education',
      method: ScrapeMethod.STATIC,
      cadenceHours: 12,
    },
  ];
});

/** @type {import('../types.js').SourceMeta[]} */
const nationalSources = [
  {
    id: 'ibps',
    name: 'Institute of Banking Personnel Selection (IBPS)',
    homepageUrl: 'https://www.ibps.in',
    tier: SourceTier.TIER_2,
    category: 'central_exam',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
  {
    id: 'rrb',
    name: 'Railway Recruitment Boards (RRB)',
    homepageUrl: 'https://www.rrbcdg.gov.in',
    tier: SourceTier.TIER_2,
    category: 'central_exam',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
  {
    id: 'isro',
    name: 'Indian Space Research Organisation (ISRO) - Careers',
    homepageUrl: 'https://www.isro.gov.in/Careers.html',
    tier: SourceTier.TIER_2,
    category: 'central_govt_jobs',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
  {
    id: 'drdo',
    name: 'Defence Research and Development Organisation (DRDO) - Careers',
    homepageUrl: 'https://www.drdo.gov.in',
    tier: SourceTier.TIER_2,
    category: 'central_govt_jobs',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
  {
    id: 'railway',
    name: 'Indian Railways - Recruitment',
    homepageUrl: 'https://indianrailways.gov.in',
    tier: SourceTier.TIER_2,
    category: 'central_govt_jobs',
    method: ScrapeMethod.STATIC,
    cadenceHours: 12,
  },
];

/** @type {import('../types.js').SourceMeta[]} */
export const allSources = [...firstWave, ...nationalSources, ...generatedRegionalSources];

/** @type {Record<string, import('../types.js').SourceMeta>} */
export const sourceRegistry = Object.freeze(
  Object.fromEntries(allSources.map((s) => [s.id, s]))
);

export function getSourceMeta(sourceId) {
  return sourceRegistry[sourceId];
}

export function listSources() {
  return allSources.slice();
}

export function validateRegistry() {
  const ids = new Set();
  for (const s of allSources) {
    if (ids.has(s.id)) throw new Error(`Duplicate source id: ${s.id}`);
    ids.add(s.id);

    if (s.cadenceHours < 6 || s.cadenceHours > 12) {
      throw new Error(`Invalid cadenceHours for ${s.id}: ${s.cadenceHours}`);
    }

    if (![ScrapeMethod.STATIC, ScrapeMethod.DYNAMIC, ScrapeMethod.API].includes(s.method)) {
      throw new Error(`Invalid method for ${s.id}: ${s.method}`);
    }
  }

  if (allSources.length < 200) {
    throw new Error(`Registry too small: ${allSources.length}`);
  }
}
