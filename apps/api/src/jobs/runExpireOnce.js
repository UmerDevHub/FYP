import { db } from '../config/db.js';
import { expireOverdue } from './expireOverdue.js';

// npm run job:expire: runs the expiry job once by hand.
const expiredCount = await expireOverdue(Date.now());
console.log(`${expiredCount} sell requests expired.`);
await db.destroy();
