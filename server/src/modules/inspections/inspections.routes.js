import { ROLE } from '@v360/shared/constants';
import {
  approveExistingStockInspectionSchema,
  approveInspectionSchema,
  decisionRemarksSchema,
  idParamSchema,
  inspectionDraftSchema,
  inspectionListSchema,
  photoCaptionSchema,
  startInspectionSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { sendInspectionPdf } from '../../lib/inspectionPdf.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadPhoto } from '../../middleware/uploadPhoto.js';
import { validate } from '../../middleware/validate.js';
import { addPhoto, saveDraft, submitInspection } from './inspectionDraft.service.js';
import {
  approveExistingStockInspection,
  approveInspection,
  approveOwnCarInspection,
  rejectInspection,
  returnInspection,
} from './inspectionReview.service.js';
import {
  getInspection,
  getInspectionPdf,
  listInspections,
  startInspection,
} from './inspections.service.js';

export const inspectionsRouter = Router();

const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const onlyManager = requireRole(ROLE.BRANCH_MANAGER);
const readId = validate(idParamSchema, 'params');

inspectionsRouter.use(authenticate);

inspectionsRouter.get(
  '/',
  branchStaff,
  validate(inspectionListSchema, 'query'),
  async (req, res) => {
    const inspections = await listInspections(req.user, req.valid.query.status);
    res.json({ data: inspections });
  },
);

inspectionsRouter.post('/', onlySalesStaff, validate(startInspectionSchema), async (req, res) => {
  const created = await startInspection(req.user, req.valid.body);
  res.status(201).json({ data: created });
});

inspectionsRouter.get('/:id', branchStaff, readId, async (req, res) => {
  const inspection = await getInspection(req.user, req.valid.params.id);
  res.json({ data: inspection });
});

inspectionsRouter.get('/:id/report/pdf', branchStaff, readId, async (req, res) => {
  const report = await getInspectionPdf(req.user, req.valid.params.id);
  sendInspectionPdf(res, report);
});

inspectionsRouter.put(
  '/:id',
  onlySalesStaff,
  readId,
  validate(inspectionDraftSchema),
  async (req, res) => {
    const updated = await saveDraft(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: updated });
  },
);

inspectionsRouter.post(
  '/:id/photos',
  onlySalesStaff,
  readId,
  uploadPhoto,
  validate(photoCaptionSchema),
  async (req, res) => {
    const { id } = req.valid.params;
    const updated = await addPhoto(req.user, id, req.file, req.valid.body.caption);
    res.status(201).json({ data: updated });
  },
);

inspectionsRouter.post('/:id/submit', onlySalesStaff, readId, async (req, res) => {
  const updated = await submitInspection(req.user, req.valid.params.id);
  res.json({ data: updated });
});

inspectionsRouter.post(
  '/:id/approve',
  onlyManager,
  readId,
  validate(approveInspectionSchema),
  async (req, res) => {
    const updated = await approveInspection(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: updated });
  },
);

inspectionsRouter.post(
  '/:id/approve-existing-stock',
  onlyManager,
  readId,
  validate(approveExistingStockInspectionSchema),
  async (req, res) => {
    const updated = await approveExistingStockInspection(
      req.user,
      req.valid.params.id,
      req.valid.body,
    );
    res.json({ data: updated });
  },
);

inspectionsRouter.post('/:id/approve-own-car', onlyManager, readId, async (req, res) => {
  const updated = await approveOwnCarInspection(req.user, req.valid.params.id);
  res.json({ data: updated });
});

inspectionsRouter.post(
  '/:id/return',
  onlyManager,
  readId,
  validate(decisionRemarksSchema),
  async (req, res) => {
    const { id } = req.valid.params;
    const updated = await returnInspection(req.user, id, req.valid.body.remarks);
    res.json({ data: updated });
  },
);

inspectionsRouter.post(
  '/:id/reject',
  onlyManager,
  readId,
  validate(decisionRemarksSchema),
  async (req, res) => {
    const { id } = req.valid.params;
    const updated = await rejectInspection(req.user, id, req.valid.body.remarks);
    res.json({ data: updated });
  },
);
