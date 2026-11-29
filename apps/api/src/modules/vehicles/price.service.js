import { VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { loadVehicle, getVehicleForStaff } from './vehicleListing.service.js';
import { insertPriceChange, lockVehicle, updateSellingPrice } from './price.repository.js';

// FR-BM-04 and FR-IV-06: every price is kept with the old price, the new price, who and when.
export async function savePriceChange(trx, { vehicleId, oldPrice, newPrice, reason, userId }) {
  await insertPriceChange(trx, { vehicleId, oldPrice, newPrice, reason, changedBy: userId });
  // NFR-SC-10: the same change in the activity log.
  await logActivity(trx, {
    userId,
    action: 'selling_price_changed',
    entityType: 'vehicle',
    entityId: vehicleId,
    oldValue: { sellingPrice: oldPrice },
    newValue: { sellingPrice: newPrice },
  });
}

// UC-30: only the manager of the branch, only for a car that is Ready for sale.
export async function changePrice(manager, vehicleId, form) {
  await loadVehicle(manager, vehicleId);
  await db.transaction(async (trx) => {
    const vehicle = await lockVehicle(trx, vehicleId);
    if (vehicle.status !== VEHICLE_STATUS.READY_FOR_SALE) {
      throw new ApiError(409, 'Only the price of a car that is ready for sale can be changed.');
    }
    await updateSellingPrice(trx, vehicleId, form.newPrice);
    await savePriceChange(trx, {
      vehicleId,
      oldPrice: vehicle.sellingPrice,
      newPrice: form.newPrice,
      reason: form.reason,
      userId: manager.id,
    });
  });
  return getVehicleForStaff(manager, vehicleId);
}
