/**
 * VidyaSutra - Express Application Setup
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import compression from 'compression';
import { helmetConfig, apiLimiter } from './middleware/security.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js';
import healthRouter from './routes/health.js';
import apiRouter from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.resolve(__dirname, '../../public');

const app = express();

app.use(helmetConfig);
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

app.use('/health', healthRouter);
app.use('/api/health', healthRouter);
app.use('/api', apiLimiter, apiRouter);

app.use(
  express.static(publicPath, {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else if (filePath.match(/\.(css|js|svg|png|jpg|ico)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    }
  })
);

app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    !req.path.startsWith('/api') &&
    !req.path.startsWith('/health') &&
    req.accepts('html')
  ) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    return res.sendFile(path.join(publicPath, 'index.html'));
  }
  return next();
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
