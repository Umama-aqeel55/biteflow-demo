import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import voiceRoutes from './routes/voice.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

export function createApp() {
  const app = express();

  app.use((req, res, next) => {
    const allowedOrigins = env.corsOrigin.split(',').map((o) => o.trim()).filter(Boolean);
    const origin = req.headers.origin;
    if (origin && (allowedOrigins.includes('*') || allowedOrigins.includes(origin))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '4mb' }));

  const publicAssetsDir = path.join(repoRoot, 'frontend', 'public', 'assets');
  if (fs.existsSync(publicAssetsDir)) {
    app.use('/assets', express.static(publicAssetsDir, { maxAge: '7d', etag: true }));
  }

  app.use('/api', healthRoutes);
  app.use('/api', voiceRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
app.listen(env.port, '0.0.0.0', () => {
  console.log(`BiteFlow Burgers Backend API listening on http://localhost:${env.port}`);
});
