# Job Schema System

A comprehensive job posting data model system with TypeScript interfaces, JSON Schema validation, normalization utilities, and PostgreSQL persistence via Prisma.

## Features

- **First-class Job Data Model**: Strongly-typed TypeScript interfaces for job postings
- **Schema Validation**: JSON Schema and Zod validation with runtime type checking
- **Normalization**: Automatic data normalization with UUID generation, timestamp stamping, and defaulting
- **PostgreSQL Database**: Full database schema with migrations via Prisma
- **Deduplication**: Indexes and unique constraints for efficient deduplication
- **Persistence Helpers**: High-level APIs for database operations
- **Comprehensive Tests**: Unit tests for schema validation and database operations

## Database Schema

### Tables

1. **sources** - Job data sources
   - `id` (UUID, primary key)
   - `name` (unique)
   - `url`
   - `createdAt`, `updatedAt`

2. **jobs** - Job postings
   - `id` (UUID, primary key)
   - `externalId` (optional, for source system IDs)
   - `title`, `company`, `location`
   - `description`, `salary`, `employmentType`, `experienceLevel`
   - `skills[]`, `benefits[]`
   - `applicationUrl`, `postedAt`, `expiresAt`
   - `sourceId` (foreign key to sources)
   - `rawPayload` (JSONB, preserves original data)
   - `createdAt`, `updatedAt`
   - **Unique constraint**: `(sourceId, externalId)` for deduplication
   - **Indexes**: sourceId, externalId, title, company, createdAt

3. **ingestion_logs** - Ingestion tracking
   - `id` (UUID, primary key)
   - `sourceId` (foreign key to sources)
   - `status` (pending, processing, completed, failed)
   - `recordCount`, `errorMsg`
   - `startedAt`, `completedAt`
   - **Indexes**: sourceId, status, startedAt

## Installation

```bash
npm install
```

## Database Setup

```bash
# Start local Prisma Postgres database
npx prisma dev

# Or configure your own PostgreSQL connection in .env:
# DATABASE_URL="postgresql://user:password@localhost:5432/mydb"

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

## Usage

### Normalizing Job Data

```typescript
import { normalizeJob, normalizeJobs } from './utils/normalizer';

const rawJob = {
  title: 'Software Engineer',
  company: 'Tech Corp',
  location: 'San Francisco, CA',
  description: 'We are looking for...',
  salary: '$100k - $150k',
  skills: ['JavaScript', 'TypeScript', 'React'],
};

const sourceId = '123e4567-e89b-12d3-a456-426614174000';
const normalized = normalizeJob(rawJob, sourceId);

// Automatically adds:
// - UUID (id field)
// - Timestamps (createdAt, updatedAt)
// - Defaults for missing fields
// - Validated and type-safe
```

### Persisting Jobs

```typescript
import { createPersistenceHelper } from './db/persistence';

const persistence = createPersistenceHelper();

// Create a source
const source = await persistence.sources.create({
  name: 'LinkedIn',
  url: 'https://linkedin.com',
});

// Save normalized jobs
const jobs = normalizeJobs(rawPayloads, source.id);
await persistence.saveNormalizedJobs(jobs);

// Or use the high-level ingestion API
const result = await persistence.ingestJobsFromSource(
  'LinkedIn',
  rawPayloads,
  normalizeJob
);

console.log(`Ingested ${result.jobs.length} jobs from ${result.source.name}`);
```

### Using Repositories Directly

```typescript
import { getPrismaClient } from './db/client';
import { JobRepository, SourceRepository } from './db/repositories';

const prisma = getPrismaClient();
const jobRepo = new JobRepository(prisma);
const sourceRepo = new SourceRepository(prisma);

// Find or create a source
const source = await sourceRepo.findOrCreate({
  name: 'Indeed',
  url: 'https://indeed.com',
});

// Create a job
const job = await jobRepo.create({
  title: 'Developer',
  company: 'Acme Inc',
  sourceId: source.id,
  skills: ['Python', 'Django'],
});

// Upsert (create or update based on externalId)
await jobRepo.upsert({
  externalId: 'job-123',
  title: 'Updated Title',
  company: 'Updated Company',
  sourceId: source.id,
});

// List jobs
const jobs = await jobRepo.list({ sourceId: source.id, limit: 10 });
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

## Scripts

- `npm run build` - Compile TypeScript
- `npm test` - Run tests
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Create and apply migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Project Structure

```
src/
├── types/           # TypeScript interfaces
│   └── job.types.ts
├── schema/          # Schema definitions
│   ├── job.schema.json  # JSON Schema
│   └── job.zod.ts       # Zod schemas
├── utils/           # Utilities
│   └── normalizer.ts    # Job normalization
├── db/              # Database layer
│   ├── client.ts        # Prisma client
│   ├── persistence.ts   # High-level persistence API
│   └── repositories/    # Data repositories
│       ├── job.repository.ts
│       ├── source.repository.ts
│       └── ingestion-log.repository.ts
└── index.ts         # Main exports

prisma/
├── schema.prisma    # Prisma schema
└── migrations/      # Database migrations
```

## Key Features

### Schema Validation

The system uses Zod for runtime validation with automatic type inference:

```typescript
import { JobSchema, RawJobPayloadSchema } from './schema/job.zod';

// Validates and returns typed data
const job = JobSchema.parse(data);

// Validates raw scrape data
const raw = RawJobPayloadSchema.parse(scraped);
```

### Normalization

The normalizer handles:
- UUID generation for unique IDs
- Timestamp generation (createdAt, updatedAt)
- Default values for missing fields
- Date parsing and validation
- Preservation of raw payload
- Type-safe output

### Deduplication

Jobs are deduplicated using:
- Unique constraint on `(sourceId, externalId)`
- Upsert operations that update existing records
- `createMany` with `skipDuplicates` option

### Indexing

Optimized indexes for:
- Source lookups
- External ID lookups
- Text search (title, company)
- Time-based queries (createdAt)
- Status filtering (ingestion logs)

## License

ISC
