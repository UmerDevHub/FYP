import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { countPhotos, findRatings } from '../public-cars/publicCars.service.js';

export const favouritesRouter = Router();
favouritesRouter.use(authenticate, requireRole(ROLE.CUSTOMER));

const readId = validate(idParamSchema, 'params');

async function findFavourites(userId) {
  const cars = await db('favourites')
    .join('vehicles', 'vehicles.id', 'favourites.vehicleId')
    .join('branches', 'branches.id', 'vehicles.branchId')
    .leftJoin('vehiclePhotos', (join) => {
      join.on('vehiclePhotos.vehicleId', 'vehicles.id').andOnVal('vehiclePhotos.isCover', true);
    })
    .where('favourites.userId', userId)
    .select([
      'vehicles.id',
      'vehicles.make',
      'vehicles.model',
      'vehicles.variant',
      'vehicles.year',
      'vehicles.mileageKm',
      'vehicles.fuelType',
      'vehicles.transmission',
      'vehicles.engineCc',
      'vehicles.sellingPrice',
      'vehicles.listedAt',
      'branches.name as branchName',
      'branches.city as branchCity',
      'vehiclePhotos.filePath as coverPhoto',
      db.raw('(vehicles.status = ? AND NOT vehicles.is_deleted) AS is_available', [
        VEHICLE_STATUS.READY_FOR_SALE,
      ]),
    ])
    .orderBy('favourites.createdAt', 'desc');

  const carIds = cars.map((car) => car.id);
  const ratings = await findRatings(carIds);
  const photoCounts = await countPhotos(carIds);
  return cars.map((car) => ({
    ...car,
    rating: ratings[car.id] ?? null,
    photoCount: photoCounts[car.id] ?? 0,
  }));
}

favouritesRouter.get('/', async (req, res) => {
  const favourites = await findFavourites(req.user.id);
  res.json({ data: favourites });
});

favouritesRouter.put('/:id', readId, async (req, res) => {
  const vehicleId = req.valid.params.id;
  const car = await db('vehicles')
    .select(['id'])
    .where({
      id: vehicleId,
      status: VEHICLE_STATUS.READY_FOR_SALE,
      isDeleted: false,
    })
    .first();

  if (!car) {
    throw new ApiError(404, 'This car is not for sale.');
  }

  await db('favourites')
    .insert({ userId: req.user.id, vehicleId: vehicleId })
    .onConflict()
    .ignore();

  const favourites = await findFavourites(req.user.id);
  res.json({ data: favourites });
});

favouritesRouter.delete('/:id', readId, async (req, res) => {
  const vehicleId = req.valid.params.id;
  await db('favourites').where({ userId: req.user.id, vehicleId: vehicleId }).delete();

  const favourites = await findFavourites(req.user.id);
  res.json({ data: favourites });
});
