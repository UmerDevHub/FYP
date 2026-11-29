import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { savePhoto } from '../src/lib/files.js';

const PICTURES_DIR = path.resolve(import.meta.dirname, 'pictures');
const PICTURE_VIEWS = ['side', 'front', 'rear', 'wheel'];

// Copies the four drawn pictures of a car into the uploads folder, under random names.
export async function copyPictures(picture) {
  const fileNames = [];
  for (const view of PICTURE_VIEWS) {
    const buffer = await readFile(path.join(PICTURES_DIR, `${picture}-${view}.jpg`));
    fileNames.push(await savePhoto(buffer));
  }
  return fileNames;
}
