import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const createDataLoader = (parseFn) => (filePath) => async () =>
  parseFn(await readFile(resolve(process.cwd(), filePath), 'utf8'));

export const loadTrainingData = createDataLoader(JSON.parse);

export const seedClassifier =
  (trainFn) => (dataLoaderFn) => async (classifier) =>
    trainFn(classifier)(await dataLoaderFn());
