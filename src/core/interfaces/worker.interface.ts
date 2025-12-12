import { ScrapeResult } from './adapter.interface';

export interface WorkerTask {
  id: string;
  adapterName: string;
  params?: unknown;
  priority?: number;
  createdAt: Date;
}

export interface WorkerResult {
  taskId: string;
  result: ScrapeResult;
  completedAt: Date;
}

export interface IWorker {
  id: string;
  isRunning: boolean;
  start(): Promise<void>;
  stop(): Promise<void>;
  executeTask(task: WorkerTask): Promise<WorkerResult>;
}
