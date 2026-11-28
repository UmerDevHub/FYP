import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { addVehicleHistory } from '../../lib/changeStatus.js';
import { deletePhoto, savePhoto } from '../../lib/files.js';
import {
  countVehiclePhotos,
  findVehicleById,
  findVehicleHistory,
  findVehiclePhotos,
  insertVehiclePhoto,
  softDeleteVehicle,
  updateVehicleDetails,
} from './vehicles.repository.js';

// Loads a car that is not deleted and checks the branch (FR-AU-07). An admin passes.
async function loadVehicle(user, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);
  if (!vehicle) throw new ApiError(404, 'This car does not exist.');
  assertBranchAccess(user, vehicle.branchId);
  return vehicle;
}

// The staff view of one car, with its listing photos.
export async function getVehicleForStaff(user, vehicleId) {
  const vehicle = await loadVehicle(user, vehicleId);
  return { ...vehicle, photos: await findVehiclePhotos(vehicleId) };
}

// FR-SS-03: sales staff change the details and the description. The schema already refused a
// price, so only those fields reach this point.
export async function editVehicle(staff, vehicleId, changes) {
  await loadVehicle(staff, vehicleId);
  await updateVehicleDetails(vehicleId, changes);
  await logActivity(db, {
    userId: staff.id,
    action: 'listing_edited',
    entityType: 'vehicle',
    entityId: vehicleId,
    newValue: changes,
  });
  return getVehicleForStaff(staff, vehicleId);
}

// FR-SS-03: a listing photo. The first photo of a car is its cover in the public list (S7).
export async function addVehiclePhoto(staff, vehicleId, file) {
  await loadVehicle(staff, vehicleId);
  const photoCount = await countVehiclePhotos(vehicleId);
  const fileName = await savePhoto(file.buffer);
  try {
    await insertVehiclePhoto({
      vehicleId,
      filePath: fileName,
      sortOrder: photoCount,
      isCover: photoCount === 0,
    });
  } catch (error) {
    await deletePhoto(fileName);
    throw error;
  }
  return getVehicleForStaff(staff, vehicleId);
}

// FR-SS-04: a soft delete with a row in the vehicle history. The car leaves every list.
export async function deleteVehicle(staff, vehicleId) {
  const vehicle = await loadVehicle(staff, vehicleId);
  await db.transaction(async (trx) => {
    await softDeleteVehicle(trx, vehicleId, staff.id);
    await addVehicleHistory(trx, {
      vehicleId,
      fromStatus: vehicle.status,
      toStatus: vehicle.status,
      userId: staff.id,
      note: 'Listing deleted',
    });
    await logActivity(trx, {
      userId: staff.id,
      action: 'listing_deleted',
      entityType: 'vehicle',
      entityId: vehicleId,
    });
  });
}

// FR-AC-03 and UC-19: every status change of the car, with who and when.
export async function getVehicleHistory(user, vehicleId) {
  await loadVehicle(user, vehicleId);
  return findVehicleHistory(vehicleId);
}
