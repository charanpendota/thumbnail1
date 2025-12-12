import { PrismaClient } from '@prisma/client';
import { Job, NormalizedJob } from '../../types/job.types';

export interface CreateJobData {
  externalId?: string | null;
  title: string;
  company: string;
  location?: string | null;
  description?: string | null;
  salary?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  skills?: string[];
  benefits?: string[];
  applicationUrl?: string | null;
  postedAt?: Date | null;
  expiresAt?: Date | null;
  sourceId: string;
  rawPayload?: any;
}

export class JobRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateJobData): Promise<Job> {
    return this.prisma.job.create({
      data: {
        externalId: data.externalId,
        title: data.title,
        company: data.company,
        location: data.location,
        description: data.description,
        salary: data.salary,
        employmentType: data.employmentType,
        experienceLevel: data.experienceLevel,
        skills: data.skills || [],
        benefits: data.benefits || [],
        applicationUrl: data.applicationUrl,
        postedAt: data.postedAt,
        expiresAt: data.expiresAt,
        sourceId: data.sourceId,
        rawPayload: data.rawPayload,
      },
    });
  }

  async createFromNormalized(normalizedJob: NormalizedJob): Promise<Job> {
    return this.create({
      externalId: normalizedJob.externalId,
      title: normalizedJob.title,
      company: normalizedJob.company,
      location: normalizedJob.location,
      description: normalizedJob.description,
      salary: normalizedJob.salary,
      employmentType: normalizedJob.employmentType,
      experienceLevel: normalizedJob.experienceLevel,
      skills: normalizedJob.skills,
      benefits: normalizedJob.benefits,
      applicationUrl: normalizedJob.applicationUrl,
      postedAt: normalizedJob.postedAt,
      expiresAt: normalizedJob.expiresAt,
      sourceId: normalizedJob.sourceId,
      rawPayload: normalizedJob.rawPayload,
    });
  }

  async createMany(jobs: CreateJobData[]): Promise<number> {
    const result = await this.prisma.job.createMany({
      data: jobs.map((job) => ({
        externalId: job.externalId,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        salary: job.salary,
        employmentType: job.employmentType,
        experienceLevel: job.experienceLevel,
        skills: job.skills || [],
        benefits: job.benefits || [],
        applicationUrl: job.applicationUrl,
        postedAt: job.postedAt,
        expiresAt: job.expiresAt,
        sourceId: job.sourceId,
        rawPayload: job.rawPayload,
      })),
      skipDuplicates: true,
    });
    return result.count;
  }

  async findById(id: string): Promise<Job | null> {
    return this.prisma.job.findUnique({
      where: { id },
    });
  }

  async findByExternalId(
    sourceId: string,
    externalId: string
  ): Promise<Job | null> {
    return this.prisma.job.findUnique({
      where: {
        sourceId_externalId: {
          sourceId,
          externalId,
        },
      },
    });
  }

  async upsert(data: CreateJobData): Promise<Job> {
    if (!data.externalId) {
      return this.create(data);
    }

    return this.prisma.job.upsert({
      where: {
        sourceId_externalId: {
          sourceId: data.sourceId,
          externalId: data.externalId,
        },
      },
      create: {
        externalId: data.externalId,
        title: data.title,
        company: data.company,
        location: data.location,
        description: data.description,
        salary: data.salary,
        employmentType: data.employmentType,
        experienceLevel: data.experienceLevel,
        skills: data.skills || [],
        benefits: data.benefits || [],
        applicationUrl: data.applicationUrl,
        postedAt: data.postedAt,
        expiresAt: data.expiresAt,
        sourceId: data.sourceId,
        rawPayload: data.rawPayload,
      },
      update: {
        title: data.title,
        company: data.company,
        location: data.location,
        description: data.description,
        salary: data.salary,
        employmentType: data.employmentType,
        experienceLevel: data.experienceLevel,
        skills: data.skills || [],
        benefits: data.benefits || [],
        applicationUrl: data.applicationUrl,
        postedAt: data.postedAt,
        expiresAt: data.expiresAt,
        rawPayload: data.rawPayload,
      },
    });
  }

  async list(options?: {
    sourceId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Job[]> {
    return this.prisma.job.findMany({
      where: options?.sourceId ? { sourceId: options.sourceId } : undefined,
      take: options?.limit,
      skip: options?.offset,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(sourceId?: string): Promise<number> {
    return this.prisma.job.count({
      where: sourceId ? { sourceId } : undefined,
    });
  }

  async delete(id: string): Promise<Job> {
    return this.prisma.job.delete({
      where: { id },
    });
  }
}
