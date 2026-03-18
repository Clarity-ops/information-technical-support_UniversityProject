export const withErrorHandling = (logger) => (fn) => async (req, res, next) => {
  try {
    await Promise.resolve(fn(req, res, next));
  } catch (error) {
    await logger(`ERROR: ${error.message}`);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message });
    }
  }
};

export const validateRequest = (keys) => (req, res, next) => {
  const isValid = keys.every(
    (key) =>
      typeof req.body[key] === 'string' && req.body[key].trim().length > 0,
  );
  if (!isValid) {
    throw new Error(
      `Invalid request: Missing required fields - ${keys.join(', ')}`,
    );
  }
  next();
};

export const httpLogger = (logger) => async (req, res, next) => {
  const start = Date.now();
  res.on('finish', async () => {
    const duration = Date.now() - start;
    await logger(
      `HTTP: ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
    );
  });
  next();
};
