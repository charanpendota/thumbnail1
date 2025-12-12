import { v4 as uuidv4 } from 'uuid';
import { RawJobPayloadSchema, JobSchema } from '../schema/job.zod';
import { RawJobPayload, NormalizedJob } from '../types/job.types';

export class JobNormalizer {
  static normalize(rawPayload: RawJobPayload, sourceId: string): NormalizedJob {
    const validatedRaw = RawJobPayloadSchema.parse(rawPayload);
    
    const now = new Date();
    
    const normalizedJob = {
      id: uuidv4(),
      externalId: validatedRaw.externalId || null,
      title: validatedRaw.title || 'Untitled Position',
      company: validatedRaw.company || 'Unknown Company',
      location: validatedRaw.location || null,
      description: validatedRaw.description || null,
      salary: validatedRaw.salary || null,
      employmentType: validatedRaw.employmentType || null,
      experienceLevel: validatedRaw.experienceLevel || null,
      skills: validatedRaw.skills || [],
      benefits: validatedRaw.benefits || [],
      applicationUrl: validatedRaw.applicationUrl === '' ? '' : (validatedRaw.applicationUrl || null),
      postedAt: this.parseDate(validatedRaw.postedAt),
      expiresAt: this.parseDate(validatedRaw.expiresAt),
      sourceId,
      rawPayload: rawPayload,
      createdAt: now,
      updatedAt: now,
    };

    return JobSchema.parse(normalizedJob);
  }

  static normalizeBatch(
    rawPayloads: RawJobPayload[],
    sourceId: string
  ): NormalizedJob[] {
    return rawPayloads.map((payload) => this.normalize(payload, sourceId));
  }

  private static parseDate(date?: string | Date | null): Date | null {
    if (!date) return null;
    
    if (date instanceof Date) {
      return isNaN(date.getTime()) ? null : date;
    }
    
    try {
      const parsed = new Date(date);
      return isNaN(parsed.getTime()) ? null : parsed;
    } catch {
      return null;
    }
  }
}

export function normalizeJob(
  rawPayload: RawJobPayload,
  sourceId: string
): NormalizedJob {
  return JobNormalizer.normalize(rawPayload, sourceId);
}

export function normalizeJobs(
  rawPayloads: RawJobPayload[],
  sourceId: string
): NormalizedJob[] {
  return JobNormalizer.normalizeBatch(rawPayloads, sourceId);
}
