import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ApiError } from './ApiError.js';

// On a host, DATA_DIR points at a disk that survives a new deploy. On a laptop it is the project folder.
const DATA_DIR = process.env.DATA_DIR || path.resolve(import.meta.dirname, '../../..');

export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DOCUMENTS_DIR = path.join(DATA_DIR, 'documents');

// Check the file's magic bytes so fake file extensions cannot pass
function findImageType(buffer) {
  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (isJpg) {
    return 'jpg';
  }

  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (isPng) {
    return 'png';
  }

  return null;
}

async function saveImage(directory, buffer) {
  const imageType = findImageType(buffer);

  if (!imageType) {
    throw new ApiError(400, 'Only JPG and PNG photos can be uploaded.');
  }

  const fileName = `${randomUUID()}.${imageType}`;
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, fileName), buffer);

  return fileName;
}

export function savePhoto(buffer) {
  return saveImage(UPLOADS_DIR, buffer);
}

export function getPhotoPath(fileName) {
  return path.join(UPLOADS_DIR, path.basename(fileName));
}

export async function deletePhoto(fileName) {
  await unlink(path.join(UPLOADS_DIR, path.basename(fileName)));
}

export function saveDocument(buffer) {
  return saveImage(DOCUMENTS_DIR, buffer);
}

export function getDocumentPath(fileName) {
  return path.join(DOCUMENTS_DIR, path.basename(fileName));
}

export async function deleteDocument(fileName) {
  await unlink(getDocumentPath(fileName));
}
