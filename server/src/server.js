import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Vehicle 360 API listening on http://localhost:${env.port}`);
});
