import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { UPLOADS_DIR } from './lib/files.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { activityRouter } from './modules/activity/activity.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { appointmentsRouter } from './modules/appointments/appointments.routes.js';
import { inspectionsRouter } from './modules/inspections/inspections.routes.js';
import { branchesRouter } from './modules/branches/branches.routes.js';
import { documentsRouter } from './modules/documents/documents.routes.js';
import { favouritesRouter } from './modules/favourites/favourites.routes.js';
import { checklistRouter } from './modules/checklist/checklist.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';
import { publicCarsRouter } from './modules/public-cars/publicCars.routes.js';
import { repairsRouter } from './modules/repairs/repairs.routes.js';
import { sellRequestsRouter } from './modules/sell-requests/sellRequests.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { vehiclesRouter } from './modules/vehicles/vehicles.routes.js';

const CLIENT_DIR = path.resolve(import.meta.dirname, '../../client/dist');

export function createApp() {
  const app = express();

  // In production one proxy sits in front, so the rate limit sees the visitor's own address
  if (env.nodeEnv === 'production') {
    app.set('trust proxy', 1);
  }

  // blob: lets a page show a file the user has just picked or downloaded
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:'],
          'worker-src': ["'self'", 'blob:'],
        },
      },
    }),
  );
  app.use(cors({ origin: [env.webOrigin], credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  app.use('/api/auth', createAuthRouter());
  app.use('/api/branches', branchesRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/sell-requests', sellRequestsRouter);
  app.use('/api/vehicles/:id/repairs', repairsRouter);
  app.use('/api/vehicles/:id/documents', documentsRouter);
  app.use('/api/favourites', favouritesRouter);
  app.use('/api/vehicles', vehiclesRouter);
  app.use('/api/vehicles', publicCarsRouter);
  app.use('/api/appointments', appointmentsRouter);
  app.use('/api/inspections', inspectionsRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/checklist-items', checklistRouter);
  app.use('/api/activity-logs', activityRouter);

  // Serve uploaded car photos
  app.use('/api/uploads', express.static(UPLOADS_DIR));

  // Serve the built website. Every address outside /api opens index.html, and React shows the page.
  if (env.nodeEnv === 'production' && existsSync(CLIENT_DIR)) {
    app.use(express.static(CLIENT_DIR));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(CLIENT_DIR, 'index.html'));
    });
  }

  // Error handlers must stay at the bottom
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
