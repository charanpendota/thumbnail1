import { config, logger } from './core';
import { ExampleAdapter } from './adapters';
import { ScraperWorker } from './workers';
import { generateId } from './shared';

async function main(): Promise<void> {
  logger.info('Starting scraping framework', {
    env: config.app.env,
    appName: config.app.appName,
  });

  const exampleAdapter = new ExampleAdapter({
    name: 'example-adapter',
    enabled: true,
  });

  const worker = new ScraperWorker('worker-1');
  worker.registerAdapter(exampleAdapter);

  await worker.start();

  const task = {
    id: generateId('task'),
    adapterName: 'example-adapter',
    params: { test: 'example' },
    createdAt: new Date(),
  };

  logger.info('Executing example task', { taskId: task.id });
  const result = await worker.executeTask(task);

  logger.info('Task result', {
    taskId: result.taskId,
    success: result.result.success,
    dataCount: result.result.data?.length,
  });

  await worker.stop();

  logger.info('Scraping framework stopped');
}

main().catch((error) => {
  logger.error('Fatal error', { error });
  process.exit(1);
});
