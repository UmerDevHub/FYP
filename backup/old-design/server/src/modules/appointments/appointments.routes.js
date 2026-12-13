import { ROLE } from '@v360/shared/constants';
import {
  appointmentListSchema,
  cancelAppointmentSchema,
  idParamSchema,
  ownCarInspectionSchema,
  slotQuerySchema,
  testDriveSchema,
  walkInAppointmentSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { sendInspectionPdf } from '../../lib/inspectionPdf.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import {
  cancelAppointment,
  completeAppointment,
  confirmAppointment,
  createWalkInAppointment,
  listBranchAppointments,
  listFreeSlots,
  listMyAppointments,
  requestOwnCarInspection,
  requestTestDrive,
} from './appointments.service.js';
import { getOwnCarReport, getOwnCarReportPdf } from './ownCarReport.service.js';

export const appointmentsRouter = Router();

const onlyCustomer = requireRole(ROLE.CUSTOMER);
const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const customerOrStaff = requireRole(ROLE.CUSTOMER, ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const readId = validate(idParamSchema, 'params');

appointmentsRouter.use(authenticate);

appointmentsRouter.get('/slots', validate(slotQuerySchema, 'query'), async (req, res) => {
  const slots = await listFreeSlots(req.valid.query);
  res.json({ data: slots });
});

appointmentsRouter.get('/mine', onlyCustomer, async (req, res) => {
  const appointments = await listMyAppointments(req.user.id);
  res.json({ data: appointments });
});

appointmentsRouter.post(
  '/test-drives',
  onlyCustomer,
  validate(testDriveSchema),
  async (req, res) => {
    const created = await requestTestDrive(req.user, req.valid.body);
    res.status(201).json({ data: created });
  },
);

appointmentsRouter.post(
  '/inspections',
  onlyCustomer,
  validate(ownCarInspectionSchema),
  async (req, res) => {
    const created = await requestOwnCarInspection(req.user, req.valid.body);
    res.status(201).json({ data: created });
  },
);

appointmentsRouter.get(
  '/',
  branchStaff,
  validate(appointmentListSchema, 'query'),
  async (req, res) => {
    const appointments = await listBranchAppointments(req.user, req.valid.query);
    res.json({ data: appointments });
  },
);

appointmentsRouter.post(
  '/walk-in',
  onlySalesStaff,
  validate(walkInAppointmentSchema),
  async (req, res) => {
    const created = await createWalkInAppointment(req.user, req.valid.body);
    res.status(201).json({ data: created });
  },
);

appointmentsRouter.post('/:id/confirm', onlySalesStaff, readId, async (req, res) => {
  const updated = await confirmAppointment(req.user, req.valid.params.id);
  res.json({ data: updated });
});

appointmentsRouter.post('/:id/complete', onlySalesStaff, readId, async (req, res) => {
  const updated = await completeAppointment(req.user, req.valid.params.id);
  res.json({ data: updated });
});

appointmentsRouter.post(
  '/:id/cancel',
  requireRole(ROLE.CUSTOMER, ROLE.SALES_STAFF),
  readId,
  validate(cancelAppointmentSchema),
  async (req, res) => {
    const updated = await cancelAppointment(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: updated });
  },
);

appointmentsRouter.get('/:id/inspection-report', customerOrStaff, readId, async (req, res) => {
  const report = await getOwnCarReport(req.user, req.valid.params.id);
  res.json({ data: report });
});

appointmentsRouter.get('/:id/inspection-report/pdf', customerOrStaff, readId, async (req, res) => {
  const report = await getOwnCarReportPdf(req.user, req.valid.params.id);
  sendInspectionPdf(res, report);
});
