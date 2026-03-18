import { appendFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

export const createLogger = (env) => (logPath) => async (message) => {
  const timestamp = new Date().toISOString();
  const logString = `[${timestamp}] [${env.toUpperCase()}] ${message}\n`;

  if (env === 'development') {
    process.stdout.write(logString);
  }

  const fullPath = resolve(process.cwd(), logPath);

  await mkdir(dirname(fullPath), { recursive: true });
  await appendFile(fullPath, logString);
};
