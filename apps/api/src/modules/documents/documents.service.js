import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { deleteDocument, getDocumentPath, saveDocument } from '../../lib/files.js';
import { loadVehicle } from '../vehicles/vehicleListing.service.js';
import {
  findDocument,
  findDocuments,
  insertDocument,
  lockDocumentOfType,
  updateDocument,
} from './documents.repository.js';

function logDocumentChange(trx, staff, vehicleId, action, newValue) {
  return logActivity(trx, {
    userId: staff.id,
    action,
    entityType: 'vehicle',
    entityId: vehicleId,
    newValue,
  });
}

export async function listDocuments(user, vehicleId) {
  await loadVehicle(user, vehicleId);
  return findDocuments(vehicleId);
}

// FR-SS-02 and UC-18: a new document, or a newer one in place of the old one of the same type.
// A replaced document must be checked again, so it is not verified any more.
export async function uploadDocument(staff, vehicleId, docType, file) {
  await loadVehicle(staff, vehicleId);
  const fileName = await saveDocument(file.buffer);
  let oldDocument;
  try {
    await db.transaction(async (trx) => {
      oldDocument = await lockDocumentOfType(trx, vehicleId, docType);
      if (oldDocument) {
        await updateDocument(trx, oldDocument.id, { filePath: fileName, isVerified: false });
      } else {
        await insertDocument(trx, { vehicleId, docType, filePath: fileName });
      }
      await logDocumentChange(trx, staff, vehicleId, 'document_uploaded', { docType });
    });
  } catch (error) {
    await deleteDocument(fileName);
    throw error;
  }
  if (oldDocument) {
    await deleteDocument(oldDocument.filePath);
  }
  return findDocuments(vehicleId);
}

async function loadDocument(vehicleId, documentId) {
  const document = await findDocument(vehicleId, documentId);
  if (!document) throw new ApiError(404, 'This document does not exist.');
  return document;
}

// FR-SS-02: staff mark a document as checked.
export async function markDocument(staff, vehicleId, documentId, isVerified) {
  await loadVehicle(staff, vehicleId);
  const document = await loadDocument(vehicleId, documentId);
  await db.transaction(async (trx) => {
    await updateDocument(trx, documentId, { isVerified });
    await logDocumentChange(trx, staff, vehicleId, 'document_marked', {
      docType: document.docType,
      isVerified,
    });
  });
  return findDocuments(vehicleId);
}

// Where the file is on the disk, after the branch check. Documents hold names, so they are never
// in the public uploads folder (NFR-SC-08).
export async function getDocumentFile(user, vehicleId, documentId) {
  await loadVehicle(user, vehicleId);
  const document = await loadDocument(vehicleId, documentId);
  return getDocumentPath(document.filePath);
}
