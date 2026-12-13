import { existsSync } from 'node:fs';
import { cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { UPLOADS_DIR } from './files.js';

const DEMO_DIR = path.resolve(import.meta.dirname, '../../db/demo-uploads');

// The demo cars' photos are kept in Git. A new server copies the ones it does not have yet.
export async function addDemoPhotos() {
  if (!existsSync(DEMO_DIR)) {
    return;
  }

  await mkdir(UPLOADS_DIR, { recursive: true });
  await cp(DEMO_DIR, UPLOADS_DIR, { recursive: true, force: false });
}
