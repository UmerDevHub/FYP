import { ROLE } from '@v360/shared/constants';
import {
  arrivalSchema,
  confirmExistingStockSchema,
  existingStockSchema,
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
import { getVehicleHistory } from './vehicleHistory.service.js';
import { addVehiclePhoto, chooseCoverPhoto, removeVehiclePhoto } from './vehiclePhotos.service.js';
import {
  changePrice,
  confirmExistingStock,
  deleteVehicle,
  editVehicle,
  getVehicleForStaff,
  listBranchVehicles,
  listStock,
  recordArrival,
  recordExistingStock,
} from './vehicles.service.js';

export const vehiclesRouter = Router();

const onlySalesStaff = requireRole(ROLE.SALES_STAFF);
const onlyManager = requireRole(ROLE.BRANCH_MANAGER);
const stockReaders = requireRole(ROLE.BRANCH_MANAGER, ROLE.ADMIN);
const branchStaff = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER);
const historyReaders = requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER, ROLE.ADMIN);
const readId = validate(idParamSchema, 'params');
const readPhotoId = validate(photoParamSchema, 'params');

vehiclesRouter.post(
  '/arrivals',
  authenticate,
  onlySalesStaff,
  validate(arrivalSchema),
  async (req, res) => {
    const vehicle = await recordArrival(req.user, req.valid.body);
    res.status(201).json({ data: vehicle });
  },
);

vehiclesRouter.post(
  '/existing-stock',
  authenticate,
  onlySalesStaff,
  validate(existingStockSchema),
  async (req, res) => {
    const vehicle = await recordExistingStock(req.user, req.valid.body);
    res.status(201).json({ data: vehicle });
  },
);

vehiclesRouter.get(
  '/manage',
  authenticate,
  branchStaff,
  validate(vehicleListSchema, 'query'),
  async (req, res) => {
    const vehicles = await listBranchVehicles(req.user, req.valid.query.status);
    res.json({ data: vehicles });
  },
);

vehiclesRouter.get(
  '/stock',
  authenticate,
  stockReaders,
  validate(stockListSchema, 'query'),
  async (req, res) => {
    const stock = await listStock(req.valid.query);
    res.json({ data: stock });
  },
);

vehiclesRouter.get('/manage/:id', authenticate, branchStaff, readId, async (req, res) => {
  const vehicle = await getVehicleForStaff(req.user, req.valid.params.id);
  res.json({ data: vehicle });
});

vehiclesRouter.patch(
  '/:id',
  authenticate,
  onlySalesStaff,
  readId,
  validate(vehicleEditSchema),
  async (req, res) => {
    const vehicle = await editVehicle(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: vehicle });
  },
);

vehiclesRouter.post(
  '/:id/photos',
  authenticate,
  onlySalesStaff,
  readId,
  uploadPhoto,
  async (req, res) => {
    const vehicle = await addVehiclePhoto(req.user, req.valid.params.id, req.file);
    res.status(201).json({ data: vehicle });
  },
);

vehiclesRouter.delete(
  '/:id/photos/:photoId',
  authenticate,
  onlySalesStaff,
  readPhotoId,
  async (req, res) => {
    const { id, photoId } = req.valid.params;
    const vehicle = await removeVehiclePhoto(req.user, id, photoId);
    res.json({ data: vehicle });
  },
);

vehiclesRouter.patch(
  '/:id/photos/:photoId/cover',
  authenticate,
  onlySalesStaff,
  readPhotoId,
  async (req, res) => {
    const { id, photoId } = req.valid.params;
    const vehicle = await chooseCoverPhoto(req.user, id, photoId);
    res.json({ data: vehicle });
  },
);

vehiclesRouter.post(
  '/:id/price',
  authenticate,
  onlyManager,
  readId,
  validate(priceChangeSchema),
  async (req, res) => {
    const vehicle = await changePrice(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: vehicle });
  },
);

vehiclesRouter.post(
  '/:id/confirm-existing-stock',
  authenticate,
  onlyManager,
  readId,
  validate(confirmExistingStockSchema),
  async (req, res) => {
    const vehicle = await confirmExistingStock(req.user, req.valid.params.id, req.valid.body);
    res.json({ data: vehicle });
  },
);

vehiclesRouter.delete('/:id', authenticate, onlySalesStaff, readId, async (req, res) => {
  await deleteVehicle(req.user, req.valid.params.id);
  res.status(204).end();
});

vehiclesRouter.get('/:id/history', authenticate, historyReaders, readId, async (req, res) => {
  const history = await getVehicleHistory(req.user, req.valid.params.id);
  res.json({ data: history });
});
