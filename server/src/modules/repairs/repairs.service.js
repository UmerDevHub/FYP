import { VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { changeStatus } from '../../lib/changeStatus.js';
import {
  findVehicleById,
  loadVehicle,
  notifySellerCarListed,
} from '../vehicles/vehicles.service.js';

function checkVehicleAccess(manager, vehicle) {
  if (!vehicle) {
    throw new ApiError(404, 'This car does not exist.');
  }

  assertBranchAccess(manager, vehicle.branchId);
}

async function lockVehicleInRepair(trx, manager, vehicleId) {
  const vehicle = await trx('vehicles')
    .where({ id: vehicleId, isDeleted: false })
    .forUpdate()
    .first();

  checkVehicleAccess(manager, vehicle);

  if (vehicle.status !== VEHICLE_STATUS.RECONDITIONING) {
    throw new ApiError(409, 'This car is not in reconditioning.');
  }
}

export async function listRepairs(manager, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);
  checkVehicleAccess(manager, vehicle);

  const items = await db('repairCosts')
    .select([
      'id',
      'description',
      'vendor',
      'amount',
      db.raw('incurred_on::text AS incurred_on'),
    ])
    .where({ vehicleId: vehicleId })
    .orderBy('id', 'desc');

  const sumRow = await db('repairCosts')
    .where({ vehicleId: vehicleId })
    .sum('amount as total')
    .first();

  let total = '0.00';
  if (sumRow.total) {
    total = sumRow.total;
  }

  return { items: items, total: total };
}

export async function addRepair(manager, vehicleId, form) {
  await db.transaction(async (trx) => {
    await lockVehicleInRepair(trx, manager, vehicleId);

    await trx('repairCosts').insert({
      ...form,
      vehicleId: vehicleId,
      recordedBy: manager.id,
    });

    await logActivity(trx, {
      userId: manager.id,
      action: 'repair_cost_added',
      entityType: 'vehicle',
      entityId: vehicleId,
      newValue: form,
    });
  });

  return listRepairs(manager, vehicleId);
}

export async function completeRepairs(manager, vehicleId, isNoWorkConfirmed) {
  const vehicle = await db.transaction(async (trx) => {
    await lockVehicleInRepair(trx, manager, vehicleId);

    const countRow = await trx('repairCosts')
      .where({ vehicleId: vehicleId })
      .count('id as total')
      .first();

    if (countRow.total === 0 && !isNoWorkConfirmed) {
      throw new ApiError(409, 'No repair cost is saved. Confirm that no work was needed.');
    }

    return changeStatus(trx, {
      recordType: 'vehicle',
      id: vehicleId,
      toStatus: VEHICLE_STATUS.READY_FOR_SALE,
      userId: manager.id,
      note: 'Repairs complete',
      changes: { listedAt: trx.fn.now() },
    });
  });

  await notifySellerCarListed(vehicleId);
  return vehicle;
}

export async function getAcquisitionCost(manager, vehicleId) {
  await loadVehicle(manager, vehicleId);

  // How the car was got: bought, or on consignment
  const acquisition = await db('acquisitions').where({ vehicleId: vehicleId }).first();

  if (!acquisition) {
    throw new ApiError(404, 'This car is not approved yet, so it has no cost.');
  }

  // All repair costs added together by the database. No repairs means 0.
  const sumRow = await db('repairCosts')
    .where({ vehicleId: vehicleId })
    .sum('amount as total')
    .first();

  let repairTotal = '0.00';
  if (sumRow.total) {
    repairTotal = sumRow.total;
  }

  // A consignment car has no purchase price, so only the repairs count.
  let purchasePrice = '0.00';
  if (acquisition.purchasePrice) {
    purchasePrice = acquisition.purchasePrice;
  }

  // The database adds the two amounts, so the cents are always right.
  const costResult = await db.raw('SELECT (?::numeric + ?::numeric)::numeric(12, 2) AS cost', [
    purchasePrice,
    repairTotal,
  ]);
  const costRow = costResult.rows[0];

  return {
    type: acquisition.type,
    purchasePrice: acquisition.purchasePrice,
    commissionPercent: acquisition.commissionPercent,
    repairTotal: repairTotal,
    acquisitionCost: costRow.cost,
  };
}
