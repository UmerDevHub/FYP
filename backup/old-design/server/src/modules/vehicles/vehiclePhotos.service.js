import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { deletePhoto, savePhoto } from '../../lib/files.js';
import { getVehicleForStaff, loadVehicle } from './vehicles.service.js';

async function lockVehiclePhotos(trx, vehicleId) {
  await trx('vehicles').where({ id: vehicleId }).forUpdate().first();
  return trx('vehiclePhotos').select(['id']).where({ vehicleId: vehicleId });
}

function logPhotoChange(trx, staff, vehicleId, action) {
  return logActivity(trx, {
    userId: staff.id,
    action: action,
    entityType: 'vehicle',
    entityId: vehicleId,
  });
}

async function loadPhoto(trx, vehicleId, photoId) {
  const photo = await trx('vehiclePhotos')
    .where({ id: photoId, vehicleId: vehicleId })
    .first();

  if (!photo) {
    throw new ApiError(404, 'This photo does not exist.');
  }

  return photo;
}

export async function addVehiclePhoto(staff, vehicleId, file) {
  await loadVehicle(staff, vehicleId);
  const fileName = await savePhoto(file.buffer);

  try {
    await db.transaction(async (trx) => {
      const photos = await lockVehiclePhotos(trx, vehicleId);
      const isFirstPhoto = photos.length === 0;

      await trx('vehiclePhotos').insert({
        vehicleId: vehicleId,
        filePath: fileName,
        sortOrder: photos.length,
        isCover: isFirstPhoto,
      });

      await logPhotoChange(trx, staff, vehicleId, 'listing_photo_added');
    });
  } catch (error) {
    await deletePhoto(fileName);
    throw error;
  }

  return getVehicleForStaff(staff, vehicleId);
}

export async function removeVehiclePhoto(staff, vehicleId, photoId) {
  await loadVehicle(staff, vehicleId);

  const photo = await db.transaction(async (trx) => {
    await lockVehiclePhotos(trx, vehicleId);
    const removed = await loadPhoto(trx, vehicleId, photoId);
    await trx('vehiclePhotos').where({ id: photoId }).delete();

    // If the cover photo was deleted, promote the next photo to cover
    if (removed.isCover) {
      const next = await trx('vehiclePhotos')
        .where({ vehicleId: vehicleId })
        .orderBy(['sortOrder', 'id'])
        .first();

      if (next) {
        await trx('vehiclePhotos').where({ id: next.id }).update({ isCover: true });
      }
    }

    await logPhotoChange(trx, staff, vehicleId, 'listing_photo_removed');
    return removed;
  });

  await deletePhoto(photo.filePath);
  return getVehicleForStaff(staff, vehicleId);
}

export async function chooseCoverPhoto(staff, vehicleId, photoId) {
  await loadVehicle(staff, vehicleId);

  await db.transaction(async (trx) => {
    await lockVehiclePhotos(trx, vehicleId);
    await loadPhoto(trx, vehicleId, photoId);

    await trx('vehiclePhotos').where({ vehicleId: vehicleId }).update({ isCover: false });
    await trx('vehiclePhotos').where({ id: photoId }).update({ isCover: true });
    await logPhotoChange(trx, staff, vehicleId, 'listing_cover_chosen');
  });

  return getVehicleForStaff(staff, vehicleId);
}
