import { createApp } from './app.js';
import { env } from './config/env.js';
import { addDemoPhotos } from './lib/demoPhotos.js';

await addDemoPhotos();

const app = createApp();

app.listen(env.port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Vehicle 360 API listening on http://localhost:${env.port}`);
});
