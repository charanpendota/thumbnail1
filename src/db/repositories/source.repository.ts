import { PrismaClient } from '@prisma/client';
import { Source } from '../../types/job.types';

export class SourceRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: { name: string; url?: string }): Promise<Source> {
    return this.prisma.source.create({
      data,
    });
  }

  async findById(id: string): Promise<Source | null> {
    return this.prisma.source.findUnique({
      where: { id },
    });
  }

  async findByName(name: string): Promise<Source | null> {
    return this.prisma.source.findUnique({
      where: { name },
    });
  }

  async findOrCreate(data: { name: string; url?: string }): Promise<Source> {
    const existing = await this.findByName(data.name);
    if (existing) {
      return existing;
    }
    return this.create(data);
  }

  async list(): Promise<Source[]> {
    return this.prisma.source.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: { name?: string; url?: string }): Promise<Source> {
    return this.prisma.source.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Source> {
    return this.prisma.source.delete({
      where: { id },
    });
  }
}
