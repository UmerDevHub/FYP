import { db } from '../../config/db.js';

// SQL only.
export async function insertVehicle(trx, vehicle) {
  const [saved] = await trx('vehicles').insert(vehicle).returning('*');
  return saved;
}

// The cars of one branch, newest first. status is optional (no status: every status).
export function findVehiclesOfBranch(branchId, status) {
  const query = db('vehicles')
    .select([
      'id',
      'make',
      'model',
      'year',
      'mileageKm',
      'colour',
      'registrationNo',
      'status',
      'sellingPrice',
      'receivedAt',
    ])
    .where({ branchId, isDeleted: false });
  if (status) {
    query.where({ status });
  }
  return query.orderBy('receivedAt', 'desc');
}

export function findVehicleById(vehicleId) {
  return db('vehicles').where({ id: vehicleId, isDeleted: false }).first();
}

// The customer who sold the car, if it came from a sell request (a walk-in has none).
export function findSellerOfVehicle(vehicleId) {
  return db('vehicles')
    .join('sellRequests', 'sellRequests.id', 'vehicles.sellRequestId')
    .join('users', 'users.id', 'sellRequests.customerId')
    .select(['users.id', 'users.email', 'vehicles.make', 'vehicles.model', 'vehicles.year'])
    .where('vehicles.id', vehicleId)
    .first();
}

// FR-SS-03: the car details and the description. The price is never part of these changes.
export async function updateVehicleDetails(vehicleId, changes) {
  const [vehicle] = await db('vehicles')
    .where({ id: vehicleId })
    .update({ ...changes, updatedAt: db.fn.now() })
    .returning('*');
  return vehicle;
}

export function findVehiclePhotos(vehicleId) {
  return db('vehiclePhotos')
    .select(['id', 'filePath', 'isCover'])
    .where({ vehicleId })
    .orderBy('sortOrder');
}

export async function countVehiclePhotos(vehicleId) {
  const [row] = await db('vehiclePhotos').where({ vehicleId }).count('id as total');
  return Number(row.total);
}

export function insertVehiclePhoto(photo) {
  return db('vehiclePhotos').insert(photo);
}

// FR-SS-04: a soft delete keeps the row, so the history stays; the car only leaves every list.
export function softDeleteVehicle(trx, vehicleId, userId) {
  return trx('vehicles')
    .where({ id: vehicleId })
    .update({ isDeleted: true, deletedAt: trx.fn.now(), deletedBy: userId });
}

// FR-AC-03: every status change with the old and new status, who and when.
export function findVehicleHistory(vehicleId) {
  return db('vehicleStatusHistory')
    .leftJoin('users', 'users.id', 'vehicleStatusHistory.changedBy')
    .select([
      'vehicleStatusHistory.id',
      'vehicleStatusHistory.fromStatus',
      'vehicleStatusHistory.toStatus',
      'vehicleStatusHistory.note',
      'vehicleStatusHistory.createdAt',
      'users.name as changedByName',
    ])
    .where('vehicleStatusHistory.vehicleId', vehicleId)
    .orderBy('vehicleStatusHistory.id');
}
