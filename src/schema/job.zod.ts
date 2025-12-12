import { z } from 'zod';

export const RawJobPayloadSchema = z.object({
  externalId: z.string().optional(),
  title: z.string().optional(),
  company: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  salary: z.string().optional(),
  employmentType: z.string().optional(),
  experienceLevel: z.string().optional(),
  skills: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional(),
  applicationUrl: z.string().url().optional().or(z.literal('')).or(z.null()),
  postedAt: z.union([z.string(), z.date()]).optional(),
  expiresAt: z.union([z.string(), z.date()]).optional(),
}).passthrough();

export const JobSchema = z.object({
  id: z.string().uuid(),
  externalId: z.string().nullable().optional(),
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  salary: z.string().nullable().optional(),
  employmentType: z.string().nullable().optional(),
  experienceLevel: z.string().nullable().optional(),
  skills: z.array(z.string()).default([]),
  benefits: z.array(z.string()).default([]),
  applicationUrl: z.string().url().nullable().optional().or(z.literal('')),
  postedAt: z.date().nullable().optional(),
  expiresAt: z.date().nullable().optional(),
  sourceId: z.string().uuid(),
  rawPayload: z.any().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const SourceSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  url: z.string().url().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const IngestionLogSchema = z.object({
  id: z.string().uuid(),
  sourceId: z.string().uuid(),
  status: z.enum(['pending', 'processing', 'completed', 'failed']),
  recordCount: z.number().int().nonnegative().default(0),
  errorMsg: z.string().nullable().optional(),
  startedAt: z.date(),
  completedAt: z.date().nullable().optional(),
});

export type RawJobPayloadType = z.infer<typeof RawJobPayloadSchema>;
export type JobType = z.infer<typeof JobSchema>;
export type SourceType = z.infer<typeof SourceSchema>;
export type IngestionLogType = z.infer<typeof IngestionLogSchema>;
