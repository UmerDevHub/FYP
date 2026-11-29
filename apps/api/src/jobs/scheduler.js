import { expireOverdue } from './expireOverdue.js';

const ONE_HOUR = 60 * 60 * 1000;
let isRunning = false;

// An error is logged, so the server keeps running. Two runs never overlap.
async function runJobs() {
  if (isRunning) return;
  isRunning = true;
  try {
    const expiredCount = await expireOverdue(Date.now());
    console.log(`Expiry job: ${expiredCount} sell requests expired.`);
  } catch (error) {
    console.error('Expiry job failed.', error);
  } finally {
    isRunning = false;
  }
}

// FR-NT-04: once at start-up, then every hour. Only server.js calls this, so tests have no timer.
export function startScheduler() {
  runJobs();
  setInterval(runJobs, ONE_HOUR);
}
