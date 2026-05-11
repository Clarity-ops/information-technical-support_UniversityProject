import express from 'express';
import cors from 'cors';
import { resolve } from 'node:path';
import { loadConfig, getEnv } from './utils/config.js';
import { createLogger } from './utils/logger.js';
import { classifyText, saveModel } from './ml/classifier.js';
import {
  withErrorHandling,
  validateRequest,
  httpLogger,
  upload,
  processUploadedFile,
} from './api/middlewares.js';
import { loadOrTrainClassifier } from './ml/initClassifier.js';

export const initServer = (env) => async () => {
  const rootPath = resolve(process.cwd(), '../');
  const config = await loadConfig(rootPath)('config.json');

  const port = getEnv('PORT')(3000);
  const corsOrigin = getEnv('CORS_ORIGIN')('*');

  const loggerFactory = createLogger(env);
  const errorLogger = loggerFactory(config.backend.logging.errorLog);
  const actionLogger = loggerFactory(config.backend.logging.actionLog);

  const app = express();
  const classifier =
    await loadOrTrainClassifier(config)(actionLogger)(errorLogger)();

  const handleClassification =
    (mlClassifier) => (logger) => async (req, res) => {
      const { text } = req.body;
      const category = classifyText(mlClassifier)(text);
      await logger(`ACTION: Classified text as [${category}]`);
      res.json({ category });
    };

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());
  app.use(httpLogger(actionLogger));

  app.post(
    '/api/classify',
    upload.single('document'),
    processUploadedFile,
    withErrorHandling(errorLogger)(validateRequest(['text'])),
    withErrorHandling(errorLogger)(
      handleClassification(classifier)(actionLogger),
    ),
  );

  const server = app.listen(port, async () => {
    await actionLogger(`SYSTEM: Server running on port ${port}`);
  });

  const gracefulShutdown = (signal) => async () => {
    await actionLogger(
      `SYSTEM: Received ${signal}, initiating graceful shutdown`,
    );
    server.close(async () => {
      await saveModel(classifier)(config.backend.ml.modelPath);
      await actionLogger('SYSTEM: Model saved during shutdown');
      process.exit(0);
    });
  };

  ['SIGINT', 'SIGTERM', 'SIGQUIT'].forEach((signal) => {
    process.on(signal, gracefulShutdown(signal));
  });

  process.on('uncaughtException', async (err) => {
    await errorLogger(`FATAL ERROR: ${err.message}`);
    await gracefulShutdown('uncaughtException')();
  });
};

initServer(getEnv('NODE_ENV')('development'))().catch(console.error);
