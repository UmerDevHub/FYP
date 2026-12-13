import { ROLE } from '@v360/shared/constants';
import {
  documentMarkSchema,
  documentParamSchema,
  documentUploadSchema,
  idParamSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { deleteDocument, getDocumentPath, saveDocument } from '../../lib/files.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadPhoto } from '../../middleware/uploadPhoto.js';
import { validate } from '../../middleware/validate.js';
import { loadVehicle } from '../vehicles/vehicles.service.js';

export const documentsRouter = Router({ mergeParams: true });
documentsRouter.use(authenticate);

const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const readId = validate(idParamSchema, 'params');
const readDocumentId = validate(documentParamSchema, 'params');

function findDocuments(vehicleId) {
  return db('vehicleDocuments')
    .select(['id', 'docType', 'isVerified', 'createdAt'])
    .where({ vehicleId: vehicleId })
    .orderBy('docType');
}

async function loadDocument(vehicleId, documentId) {
  const document = await db('vehicleDocuments')
    .where({ id: documentId, vehicleId: vehicleId })
    .first();

  if (!document) {
    throw new ApiError(404, 'This document does not exist.');
  }

  return document;
}

function logDocumentChange(trx, staff, vehicleId, action, newValue) {
  return logActivity(trx, {
    userId: staff.id,
    action: action,
    entityType: 'vehicle',
    entityId: vehicleId,
    newValue: newValue,
  });
}

documentsRouter.get('/', branchStaff, readId, async (req, res) => {
  const vehicleId = req.valid.params.id;
  await loadVehicle(req.user, vehicleId);
  const documents = await findDocuments(vehicleId);
  res.json({ data: documents });
});

documentsRouter.post(
  '/',
  onlySalesStaff,
  readId,
  uploadPhoto,
  validate(documentUploadSchema),
  async (req, res) => {
    const vehicleId = req.valid.params.id;
    const { docType } = req.valid.body;

    await loadVehicle(req.user, vehicleId);
    const fileName = await saveDocument(req.file.buffer);
    let oldDocument;

    try {
      await db.transaction(async (trx) => {
        oldDocument = await trx('vehicleDocuments')
          .where({ vehicleId: vehicleId, docType: docType })
          .forUpdate()
          .first();

        if (oldDocument) {
          await trx('vehicleDocuments')
            .where({ id: oldDocument.id })
            .update({ filePath: fileName, isVerified: false });
        } else {
          await trx('vehicleDocuments').insert({
            vehicleId: vehicleId,
            docType: docType,
            filePath: fileName,
          });
        }

        await logDocumentChange(trx, req.user, vehicleId, 'document_uploaded', {
          docType: docType,
        });
      });
    } catch (error) {
      await deleteDocument(fileName);
      throw error;
    }

    if (oldDocument) {
      await deleteDocument(oldDocument.filePath);
    }

    const documents = await findDocuments(vehicleId);
    res.status(201).json({ data: documents });
  },
);

documentsRouter.patch(
  '/:documentId',
  onlySalesStaff,
  readDocumentId,
  validate(documentMarkSchema),
  async (req, res) => {
    const { id, documentId } = req.valid.params;
    const { isVerified } = req.valid.body;

    await loadVehicle(req.user, id);
    const document = await loadDocument(id, documentId);

    await db.transaction(async (trx) => {
      await trx('vehicleDocuments').where({ id: documentId }).update({ isVerified: isVerified });
      await logDocumentChange(trx, req.user, id, 'document_marked', {
        docType: document.docType,
        isVerified: isVerified,
      });
    });

    const documents = await findDocuments(id);
    res.json({ data: documents });
  },
);

documentsRouter.get('/:documentId/file', branchStaff, readDocumentId, async (req, res) => {
  const { id, documentId } = req.valid.params;

  await loadVehicle(req.user, id);
  const document = await loadDocument(id, documentId);
  const filePath = getDocumentPath(document.filePath);

  res.set('Cache-Control', 'no-store').sendFile(filePath);
});
