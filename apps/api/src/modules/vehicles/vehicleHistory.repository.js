import { db } from '../../config/db.js';

// SQL only: the three parts of the history of a car (UC-19).
export function findStatusHistory(vehicleId) {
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

export function findInspectionHistory(vehicleId) {
  return db('inspectionEvents')
    .join('inspections', 'inspections.id', 'inspectionEvents.inspectionId')
    .leftJoin('users', 'users.id', 'inspectionEvents.userId')
    .select([
      'inspectionEvents.id',
      'inspectionEvents.action',
      'inspectionEvents.remarks as note',
      'inspectionEvents.createdAt',
      'users.name as changedByName',
    ])
    .where('inspections.vehicleId', vehicleId)
    .orderBy('inspectionEvents.id');
}

export function findPriceHistory(vehicleId) {
  return db('priceChanges')
    .join('users', 'users.id', 'priceChanges.changedBy')
    .select([
      'priceChanges.id',
      'priceChanges.oldPrice',
      'priceChanges.newPrice',
      'priceChanges.reason as note',
      'priceChanges.createdAt',
      'users.name as changedByName',
    ])
    .where('priceChanges.vehicleId', vehicleId)
    .orderBy('priceChanges.id');
}
