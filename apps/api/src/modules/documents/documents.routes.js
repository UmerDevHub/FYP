import { ROLE } from '@v360/shared/constants';
import {
  documentMarkSchema,
  documentParamSchema,
  documentUploadSchema,
  idParamSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadPhoto } from '../../middleware/uploadPhoto.js';
import { validate } from '../../middleware/validate.js';
import {
  getDocumentFile,
  listDocuments,
  markDocument,
  uploadDocument,
} from './documents.service.js';

// Every address starts with /api/vehicles/:id/documents. Only staff of the branch (the service
// checks the branch).
export const documentsRouter = Router({ mergeParams: true });
documentsRouter.use(authenticate);

const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const readId = validate(idParamSchema, 'params');
const readDocumentId = validate(documentParamSchema, 'params');

documentsRouter.get('/', branchStaff, readId, async (req, res) => {
  res.json({ data: await listDocuments(req.user, req.valid.params.id) });
});

documentsRouter.post(
  '/',
  onlySalesStaff,
  readId,
  uploadPhoto,
  validate(documentUploadSchema),
  async (req, res) => {
    const { id } = req.valid.params;
    const documents = await uploadDocument(req.user, id, req.valid.body.docType, req.file);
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
    res.json({ data: await markDocument(req.user, id, documentId, isVerified) });
  },
);

// no-store: the browser must not keep a private paper after the log out.
documentsRouter.get('/:documentId/file', branchStaff, readDocumentId, async (req, res) => {
  const { id, documentId } = req.valid.params;
  const filePath = await getDocumentFile(req.user, id, documentId);
  res.set('Cache-Control', 'no-store').sendFile(filePath);
});
