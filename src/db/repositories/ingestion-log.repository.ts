import { PrismaClient } from '@prisma/client';
import { IngestionLog } from '../../types/job.types';

export interface CreateIngestionLogData {
  sourceId: string;
  status: string;
  recordCount?: number;
  errorMsg?: string | null;
}

export class IngestionLogRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateIngestionLogData): Promise<IngestionLog> {
    return this.prisma.ingestionLog.create({
      data: {
        sourceId: data.sourceId,
        status: data.status,
        recordCount: data.recordCount || 0,
        errorMsg: data.errorMsg,
      },
    });
  }

  async findById(id: string): Promise<IngestionLog | null> {
    return this.prisma.ingestionLog.findUnique({
      where: { id },
    });
  }

  async updateStatus(
    id: string,
    status: string,
    options?: { recordCount?: number; errorMsg?: string; completed?: boolean }
  ): Promise<IngestionLog> {
    return this.prisma.ingestionLog.update({
      where: { id },
      data: {
        status,
        recordCount: options?.recordCount,
        errorMsg: options?.errorMsg,
        completedAt: options?.completed ? new Date() : undefined,
      },
    });
  }

  async complete(
    id: string,
    recordCount: number,
    errorMsg?: string
  ): Promise<IngestionLog> {
    return this.prisma.ingestionLog.update({
      where: { id },
      data: {
        status: errorMsg ? 'failed' : 'completed',
        recordCount,
        errorMsg,
        completedAt: new Date(),
      },
    });
  }

  async listBySource(
    sourceId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<IngestionLog[]> {
    return this.prisma.ingestionLog.findMany({
      where: { sourceId },
      take: options?.limit,
      skip: options?.offset,
      orderBy: { startedAt: 'desc' },
    });
  }

  async list(options?: {
    limit?: number;
    offset?: number;
  }): Promise<IngestionLog[]> {
    return this.prisma.ingestionLog.findMany({
      take: options?.limit,
      skip: options?.offset,
      orderBy: { startedAt: 'desc' },
    });
  }

  async delete(id: string): Promise<IngestionLog> {
    return this.prisma.ingestionLog.delete({
      where: { id },
    });
  }
}
