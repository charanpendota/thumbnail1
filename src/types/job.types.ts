export interface Job {
  id: string;
  externalId?: string | null;
  title: string;
  company: string;
  location?: string | null;
  description?: string | null;
  salary?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  skills: string[];
  benefits: string[];
  applicationUrl?: string | null;
  postedAt?: Date | null;
  expiresAt?: Date | null;
  sourceId: string;
  rawPayload?: any | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Source {
  id: string;
  name: string;
  url?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IngestionLog {
  id: string;
  sourceId: string;
  status: string;
  recordCount: number;
  errorMsg?: string | null;
  startedAt: Date;
  completedAt?: Date | null;
}

export interface RawJobPayload {
  externalId?: string;
  title?: string;
  company?: string;
  location?: string;
  description?: string;
  salary?: string;
  employmentType?: string;
  experienceLevel?: string;
  skills?: string[];
  benefits?: string[];
  applicationUrl?: string;
  postedAt?: string | Date;
  expiresAt?: string | Date;
  [key: string]: any;
}

export interface NormalizedJob {
  id: string;
  externalId?: string | null;
  title: string;
  company: string;
  location?: string | null;
  description?: string | null;
  salary?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  skills: string[];
  benefits: string[];
  applicationUrl?: string | null;
  postedAt?: Date | null;
  expiresAt?: Date | null;
  sourceId: string;
  rawPayload?: any | null;
  createdAt: Date;
  updatedAt: Date;
}
