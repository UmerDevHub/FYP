import { VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { findVehicleById } from '../vehicles/vehicles.repository.js';
import { notifySellerCarListed } from '../vehicles/vehicles.service.js';
import {
  countRepairCosts,
  findRepairCosts,
  insertRepairCost,
  lockVehicle,
  sumRepairCosts,
} from './repairs.repository.js';

function checkVehicle(manager, vehicle) {
  if (!vehicle) throw new ApiError(404, 'This car does not exist.');
  assertBranchAccess(manager, vehicle.branchId);
}

// Repairs are written only while the car is in Reconditioning (FR-AC-06).
async function lockVehicleInRepair(trx, manager, vehicleId) {
  const vehicle = await lockVehicle(trx, vehicleId);
  checkVehicle(manager, vehicle);
  if (vehicle.status !== VEHICLE_STATUS.RECONDITIONING) {
    throw new ApiError(409, 'This car is not in reconditioning.');
  }
}

// FR-AC-07: the repair items of a car and their total.
export async function listRepairs(manager, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);
  checkVehicle(manager, vehicle);
  const items = await findRepairCosts(vehicleId);
  const total = await sumRepairCosts(vehicleId);
  return { items, total };
}

export async function addRepair(manager, vehicleId, form) {
  await db.transaction(async (trx) => {
    await lockVehicleInRepair(trx, manager, vehicleId);
    await insertRepairCost(trx, { ...form, vehicleId, recordedBy: manager.id });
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

// FR-AC-06: the work is complete, so the car becomes Ready for sale and is listed.
// With no item saved, the manager must confirm that no work was needed.
export async function completeRepairs(manager, vehicleId, isNoWorkConfirmed) {
  const vehicle = await db.transaction(async (trx) => {
    await lockVehicleInRepair(trx, manager, vehicleId);
    const itemCount = await countRepairCosts(trx, vehicleId);
    if (itemCount === 0 && !isNoWorkConfirmed) {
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
  // The notification goes out after the save (Table 3.1). A walk-in has no seller.
  await notifySellerCarListed(vehicleId);
  return vehicle;
}
