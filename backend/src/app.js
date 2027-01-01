import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { handleError, handleNotFound } from './middleware/errors.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { courseRoutes } from './routes/courses.js';
import { profileRoutes } from './routes/profile.js';
import { subscriptionRoutes } from './routes/subscription.js';
import { localPublicDirectory } from './services/storage.js';

export const createApp = () => {
  const app = express();

  if (config.isProduction) app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.frontendUrl }));
  app.use(express.json({ limit: '100kb' }));

  if (config.storage.mode === 'local') {
    app.use('/uploads', express.static(localPublicDirectory));
  }

  app.use(
    '/api',
    authRoutes,
    profileRoutes,
    courseRoutes,
    subscriptionRoutes,
    adminRoutes
  );

  app.use(handleNotFound);
  app.use(handleError);

  return app;
};
