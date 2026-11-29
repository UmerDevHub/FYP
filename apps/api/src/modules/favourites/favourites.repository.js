import { VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';

// SQL only. Public columns only, as in the public list. A car that is sold or deleted stays in
// the list with isAvailable false (UC-07 2a).
export function findFavourites(userId) {
  return db('favourites')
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
      'vehicles.year',
      'vehicles.mileageKm',
      'vehicles.fuelType',
      'vehicles.transmission',
      'vehicles.sellingPrice',
      'branches.name as branchName',
      'branches.city as branchCity',
      'vehiclePhotos.filePath as coverPhoto',
      db.raw('(vehicles.status = ? AND NOT vehicles.is_deleted) AS is_available', [
        VEHICLE_STATUS.READY_FOR_SALE,
      ]),
    ])
    .orderBy('favourites.createdAt', 'desc');
}

// Saving the same car twice changes nothing.
export function insertFavourite(userId, vehicleId) {
  return db('favourites').insert({ userId, vehicleId }).onConflict().ignore();
}

export function removeFavourite(userId, vehicleId) {
  return db('favourites').where({ userId, vehicleId }).delete();
}
