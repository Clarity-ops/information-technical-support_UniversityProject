import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  createClassifier,
  trainModel,
  saveModel,
  loadModel,
} from './classifier.js';
import { loadTrainingData, seedClassifier } from '../utils/dataLoader.js';

export const checkFileAccess = async (filePath) =>
  access(filePath)
    .then(() => true)
    .catch(() => false);

export const loadOrTrainClassifier =
  (config) => (actionLogger) => (errorLogger) => async () => {
    const modelPath = resolve(process.cwd(), config.backend.ml.modelPath);
    const dataPath = resolve(process.cwd(), config.backend.ml.trainingDataPath);

    const canLoadModel = await checkFileAccess(modelPath);

    if (canLoadModel) {
      try {
        const classifier = await loadModel()(modelPath);
        await actionLogger('SYSTEM: Model loaded from disk');
        return classifier;
      } catch (err) {
        await errorLogger(
          `ERROR: Failed to load model - ${err.message}. Falling back to training.`,
        );
      }
    }

    const canLoadData = await checkFileAccess(dataPath);

    if (!canLoadData) {
      await errorLogger(
        'FATAL: No model or training data found, aborting initialization',
      );
      process.exit(1);
    }

    try {
      const dataLoaderFn = loadTrainingData(config.backend.ml.trainingDataPath);
      const classifier =
        await seedClassifier(trainModel)(dataLoaderFn)(createClassifier());
      await saveModel(classifier)(modelPath);
      await actionLogger('SYSTEM: Model trained from data and saved to disk');
      return classifier;
    } catch (err) {
      await errorLogger(`FATAL: Failed to train model - ${err.message}`);
      process.exit(1);
    }
  };
