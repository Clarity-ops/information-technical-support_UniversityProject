import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const loadConfig = (basePath) => async (fileName) =>
  JSON.parse(await readFile(resolve(basePath, fileName), 'utf8'));

export const getEnv = (key) => (fallback) => process.env[key] ?? fallback;
