import multer from 'multer';
import mammoth from 'mammoth';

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

export const validateRequest = (requiredFields) => (req, res, next) => {
  if (!req.body) {
    return res.status(400).json({ error: 'Invalid request: Missing body' });
  }

  for (const field of requiredFields) {
    if (!req.body[field]) {
      return res
        .status(400)
        .json({ error: `Invalid request: Missing required fields - ${field}` });
    }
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

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const processUploadedFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return next();
    }

    req.body = req.body || {};

    const { originalname, buffer, mimetype } = req.file;

    if (originalname.endsWith('.txt') || mimetype === 'text/plain') {
      req.body.text = buffer.toString('utf-8');
      return next();
    }

    if (
      originalname.endsWith('.docx') ||
      mimetype ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer });
      req.body.text = result.value;
      return next();
    }

    return res.status(400).json({
      error: 'Непідтримуваний формат файлу. Дозволені лише .txt та .docx',
    });
  } catch {
    return res.status(500).json({
      error: 'Помилка обробки файлу на сервері',
    });
  }
};
