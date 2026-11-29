import { db } from '../../config/db.js';

// SQL only: the papers of a car. The file name stays on the server.
export function findDocuments(vehicleId) {
  return db('vehicleDocuments')
    .select(['id', 'docType', 'isVerified', 'createdAt'])
    .where({ vehicleId })
    .orderBy('docType');
}

// The car id is part of the WHERE: a document of another car is never found.
export function findDocument(vehicleId, documentId) {
  return db('vehicleDocuments').where({ id: documentId, vehicleId }).first();
}

export function lockDocumentOfType(trx, vehicleId, docType) {
  return trx('vehicleDocuments').where({ vehicleId, docType }).forUpdate().first();
}

export function insertDocument(trx, document) {
  return trx('vehicleDocuments').insert(document);
}

export function updateDocument(trx, documentId, changes) {
  return trx('vehicleDocuments').where({ id: documentId }).update(changes);
}
