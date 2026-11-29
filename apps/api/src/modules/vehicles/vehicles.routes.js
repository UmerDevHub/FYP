import { ROLE } from '@v360/shared/constants';
import {
  arrivalSchema,
  idParamSchema,
  photoParamSchema,
  priceChangeSchema,
  stockListSchema,
  vehicleEditSchema,
  vehicleListSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadPhoto } from '../../middleware/uploadPhoto.js';
import { validate } from '../../middleware/validate.js';
import { listStock } from './stock.service.js';
import { changePrice } from './price.service.js';
import { getVehicleHistory } from './vehicleHistory.service.js';
import { deleteVehicle, editVehicle, getVehicleForStaff } from './vehicleListing.service.js';
import { addVehiclePhoto, chooseCoverPhoto, removeVehiclePhoto } from './vehiclePhotos.service.js';
import { listBranchVehicles, recordArrival } from './vehicles.service.js';

export const vehiclesRouter = Router();

const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const onlyManager = requireRole(ROLE.BRANCH_MANAGER);
const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const historyReaders = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER, ROLE.ADMIN);
const readId = validate(idParamSchema, 'params');
const readPhotoId = validate(photoParamSchema, 'params');

// Paths without a number (/arrivals, /manage and /stock) come before '/:id', or the word
// would be read as an id.

// Sales staff: record the arrival of a car at their own branch.
vehiclesRouter.post(
  '/arrivals',
  authenticate,
  onlySalesStaff,
  validate(arrivalSchema),
  async (req, res) => {
    res.status(201).json({ data: await recordArrival(req.user, req.valid.body) });
  },
);

// Sales staff and managers: the cars of their own branch, filtered by status.
vehiclesRouter.get(
  '/manage',
  authenticate,
  branchStaff,
  validate(vehicleListSchema, 'query'),
  async (req, res) => {
    res.json({ data: await listBranchVehicles(req.user, req.valid.query.status) });
  },
);

// Managers: the stock of all branches, read only (FR-IV-01).
vehiclesRouter.get(
  '/stock',
  authenticate,
  onlyManager,
  validate(stockListSchema, 'query'),
  async (req, res) => {
    res.json({ data: await listStock(req.valid.query) });
  },
);

// Sales staff and managers: one car of their branch, with its listing photos.
vehiclesRouter.get('/manage/:id', authenticate, branchStaff, readId, async (req, res) => {
  res.json({ data: await getVehicleForStaff(req.user, req.valid.params.id) });
});

// Sales staff: change the details and description (never the price).
vehiclesRouter.patch(
  '/:id',
  authenticate,
  onlySalesStaff,
  readId,
  validate(vehicleEditSchema),
  async (req, res) => {
    res.json({ data: await editVehicle(req.user, req.valid.params.id, req.valid.body) });
  },
);

// Sales staff: add one listing photo.
vehiclesRouter.post(
  '/:id/photos',
  authenticate,
  onlySalesStaff,
  readId,
  uploadPhoto,
  async (req, res) => {
    res.status(201).json({ data: await addVehiclePhoto(req.user, req.valid.params.id, req.file) });
  },
);

// Sales staff: remove one listing photo.
vehiclesRouter.delete(
  '/:id/photos/:photoId',
  authenticate,
  onlySalesStaff,
  readPhotoId,
  async (req, res) => {
    const { id, photoId } = req.valid.params;
    res.json({ data: await removeVehiclePhoto(req.user, id, photoId) });
  },
);

// Sales staff: choose the cover of the public list.
vehiclesRouter.patch(
  '/:id/photos/:photoId/cover',
  authenticate,
  onlySalesStaff,
  readPhotoId,
  async (req, res) => {
    const { id, photoId } = req.valid.params;
    res.json({ data: await chooseCoverPhoto(req.user, id, photoId) });
  },
);

// Manager of the branch: a new selling price with a reason (UC-30).
vehiclesRouter.post(
  '/:id/price',
  authenticate,
  onlyManager,
  readId,
  validate(priceChangeSchema),
  async (req, res) => {
    res.json({ data: await changePrice(req.user, req.valid.params.id, req.valid.body) });
  },
);

// Sales staff: soft delete with a history row.
vehiclesRouter.delete('/:id', authenticate, onlySalesStaff, readId, async (req, res) => {
  await deleteVehicle(req.user, req.valid.params.id);
  res.status(204).end();
});

// Staff, managers and admins: the status history of a car.
vehiclesRouter.get('/:id/history', authenticate, historyReaders, readId, async (req, res) => {
  res.json({ data: await getVehicleHistory(req.user, req.valid.params.id) });
});
