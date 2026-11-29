import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { deletePhoto, savePhoto } from '../../lib/files.js';
import { getVehicleForStaff, loadVehicle } from './vehicleListing.service.js';
import {
  clearCover,
  findFirstPhoto,
  findPhoto,
  insertVehiclePhoto,
  lockVehiclePhotos,
  removePhoto,
  setCover,
} from './vehiclePhotos.repository.js';

// FR-SS-03 and UC-18: the listing photos of a car. The first photo becomes the cover.
export async function addVehiclePhoto(staff, vehicleId, file) {
  await loadVehicle(staff, vehicleId);
  const fileName = await savePhoto(file.buffer);
  try {
    await db.transaction(async (trx) => {
      const photos = await lockVehiclePhotos(trx, vehicleId);
      await insertVehiclePhoto(trx, {
        vehicleId,
        filePath: fileName,
        sortOrder: photos.length,
        isCover: photos.length === 0,
      });
      await logPhotoChange(trx, staff, vehicleId, 'listing_photo_added');
    });
  } catch (error) {
    await deletePhoto(fileName);
    throw error;
  }
  return getVehicleForStaff(staff, vehicleId);
}

function logPhotoChange(trx, staff, vehicleId, action) {
  return logActivity(trx, {
    userId: staff.id,
    action,
    entityType: 'vehicle',
    entityId: vehicleId,
  });
}

async function loadPhoto(trx, vehicleId, photoId) {
  const photo = await findPhoto(trx, vehicleId, photoId);
  if (!photo) throw new ApiError(404, 'This photo does not exist.');
  return photo;
}

// When the cover is removed, the next photo becomes the cover, so a listed car keeps one.
export async function removeVehiclePhoto(staff, vehicleId, photoId) {
  await loadVehicle(staff, vehicleId);
  const photo = await db.transaction(async (trx) => {
    await lockVehiclePhotos(trx, vehicleId);
    const removed = await loadPhoto(trx, vehicleId, photoId);
    await removePhoto(trx, photoId);
    if (removed.isCover) {
      const next = await findFirstPhoto(trx, vehicleId);
      if (next) await setCover(trx, next.id);
    }
    await logPhotoChange(trx, staff, vehicleId, 'listing_photo_removed');
    return removed;
  });
  // The file goes after the save: a failed save must not lose the picture.
  await deletePhoto(photo.filePath);
  return getVehicleForStaff(staff, vehicleId);
}

export async function chooseCoverPhoto(staff, vehicleId, photoId) {
  await loadVehicle(staff, vehicleId);
  await db.transaction(async (trx) => {
    await lockVehiclePhotos(trx, vehicleId);
    await loadPhoto(trx, vehicleId, photoId);
    await clearCover(trx, vehicleId);
    await setCover(trx, photoId);
    await logPhotoChange(trx, staff, vehicleId, 'listing_cover_chosen');
  });
  return getVehicleForStaff(staff, vehicleId);
}
