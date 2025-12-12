import * as dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  env: string;
  appName: string;
  appPort: number;
  logLevel: string;
}

export interface ScrapingConfig {
  timeout: number;
  maxRetries: number;
  retryDelay: number;
  rateLimit: number;
  concurrentWorkers: number;
}

export interface Config {
  app: AppConfig;
  scraping: ScrapingConfig;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
};

const getEnvVarAsNumber = (key: string, defaultValue?: number): number => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is not set`);
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} is not a valid number`);
  }
  return parsed;
};

export const loadConfig = (): Config => {
  return {
    app: {
      env: getEnvVar('NODE_ENV', 'development'),
      appName: getEnvVar('APP_NAME', 'scraping-framework'),
      appPort: getEnvVarAsNumber('APP_PORT', 3000),
      logLevel: getEnvVar('LOG_LEVEL', 'info'),
    },
    scraping: {
      timeout: getEnvVarAsNumber('SCRAPING_TIMEOUT', 30000),
      maxRetries: getEnvVarAsNumber('SCRAPING_MAX_RETRIES', 3),
      retryDelay: getEnvVarAsNumber('SCRAPING_RETRY_DELAY', 1000),
      rateLimit: getEnvVarAsNumber('SCRAPING_RATE_LIMIT', 10),
      concurrentWorkers: getEnvVarAsNumber('SCRAPING_CONCURRENT_WORKERS', 5),
    },
  };
};

export const config = loadConfig();
