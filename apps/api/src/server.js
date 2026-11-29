import { createApp } from './app.js';
import { env } from './config/env.js';
import { startScheduler } from './jobs/scheduler.js';

// Express 5 passes a start-up error (for example a port already in use) to this callback.
createApp().listen(env.port, (error) => {
  if (error) throw error;
  console.log(`Vehicle 360 API listening on http://localhost:${env.port}`);
  startScheduler();
});
