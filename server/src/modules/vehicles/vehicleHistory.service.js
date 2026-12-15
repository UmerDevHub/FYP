import { ROLE } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { findVehicleById } from './vehicles.service.js';

function checkHistoryAccess(user, vehicle) {
  if (user.role === ROLE.BRANCH_MANAGER || user.role === ROLE.ADMIN) {
    return;
  }

  assertBranchAccess(user, vehicle.branchId);
}

function addTypeToRows(rows, type, targetList) {
  for (const row of rows) {
    targetList.push({
      ...row,
      type: type,
      key: `${type}-${row.id}`,
    });
  }
}

export async function getVehicleHistory(user, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);

  if (!vehicle) {
    throw new ApiError(404, 'This car does not exist.');
  }

  checkHistoryAccess(user, vehicle);

  const statusRows = await db('vehicleStatusHistory')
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

  const inspectionRows = await db('inspectionEvents')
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

  const priceRows = await db('priceChanges')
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

  const changes = [];
  addTypeToRows(statusRows, 'status', changes);
  addTypeToRows(inspectionRows, 'inspection', changes);
  addTypeToRows(priceRows, 'price', changes);

  changes.sort((first, second) => {
    return first.createdAt - second.createdAt;
  });

  return {
    vehicle: {
      id: vehicleId,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      registrationNo: vehicle.registrationNo,
      status: vehicle.status,
    },
    changes: changes,
  };
}
