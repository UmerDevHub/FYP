import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { UPLOADS_DIR } from '../src/lib/files.js';

const PICTURES_DIR = path.resolve(import.meta.dirname, 'pictures');
const PICTURE_VIEWS = ['side', 'front', 'rear', 'wheel'];

// Makes a readable text for a file name: "Corolla GLi" becomes "corolla-gli"
export function makeSlug(text) {
  let slug = text.toLowerCase();
  slug = slug.replace(/[^a-z0-9]+/g, '-');
  slug = slug.replace(/^-+|-+$/g, '');
  return slug;
}

// Copies the four pictures of a car into the uploads folder.
// The new files are named after the car, for example "car-01-toyota-corolla-gli-side.jpg".
// Gives back the four file names.
export async function copyPictures(picture, newName) {
  await mkdir(UPLOADS_DIR, { recursive: true });

  const fileNames = [];

  for (const view of PICTURE_VIEWS) {
    const fromFile = path.join(PICTURES_DIR, `${picture}-${view}.jpg`);
    const fileName = `${newName}-${view}.jpg`;
    await copyFile(fromFile, path.join(UPLOADS_DIR, fileName));
    fileNames.push(fileName);
  }

  return fileNames;
}
