import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { UPLOADS_DIR } from './lib/files.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { activityRouter } from './modules/activity/activity.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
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

export function createApp() {
  const app = express();
  // Safe default security headers (for example, no guessing of file types).
  app.use(helmet());
  // Only our own web app may call the API from a browser, with cookies. Any other address
  // gets no permission header, so the browser blocks it.
  app.use(cors({ origin: [env.webOrigin], credentials: true }));
  app.use(express.json());
  // Fills req.cookies: the refresh token arrives in a cookie.
  app.use(cookieParser());

  // Public.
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
  app.use('/api/inspections', inspectionsRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/checklist-items', checklistRouter);
  app.use('/api/activity-logs', activityRouter);
  // Photos have long random names, so the address of one cannot be guessed (NFR-SC-07).
  app.use('/api/uploads', express.static(UPLOADS_DIR));

  // These two stay last: every route must be registered above them.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
