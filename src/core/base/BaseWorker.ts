import { IWorker, WorkerTask, WorkerResult } from '../interfaces/worker.interface';
import { IAdapter } from '../interfaces/adapter.interface';
import { logger } from '../logger';

export abstract class BaseWorker implements IWorker {
  public readonly id: string;
  public isRunning: boolean;
  protected adapters: Map<string, IAdapter>;

  constructor(id: string) {
    this.id = id;
    this.isRunning = false;
    this.adapters = new Map();
  }

  registerAdapter(adapter: IAdapter): void {
    this.adapters.set(adapter.name, adapter);
    logger.info(`Adapter registered: ${adapter.name}`, { workerId: this.id });
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn(`Worker ${this.id} is already running`);
      return;
    }

    logger.info(`Starting worker: ${this.id}`);
    this.isRunning = true;

    for (const adapter of this.adapters.values()) {
      await adapter.initialize();
    }
  }

  async stop(): Promise<void> {
    if (!this.isRunning) {
      logger.warn(`Worker ${this.id} is not running`);
      return;
    }

    logger.info(`Stopping worker: ${this.id}`);
    this.isRunning = false;

    for (const adapter of this.adapters.values()) {
      await adapter.shutdown();
    }
  }

  async executeTask(task: WorkerTask): Promise<WorkerResult> {
    if (!this.isRunning) {
      throw new Error(`Worker ${this.id} is not running`);
    }

    logger.info(`Executing task: ${task.id}`, {
      workerId: this.id,
      adapter: task.adapterName,
    });

    const adapter = this.adapters.get(task.adapterName);
    if (!adapter) {
      throw new Error(`Adapter ${task.adapterName} not found in worker ${this.id}`);
    }

    const result = await adapter.scrape(task.params);
    const completedAt = new Date();

    logger.info(`Task completed: ${task.id}`, {
      workerId: this.id,
      success: result.success,
      duration: result.duration,
    });

    return {
      taskId: task.id,
      result,
      completedAt,
    };
  }
}
