// SQL only: the listing photos of a car.

// Locks the car, so two people cannot change its photos at the same moment.
export async function lockVehiclePhotos(trx, vehicleId) {
  await trx('vehicles').where({ id: vehicleId }).forUpdate().first();
  return trx('vehiclePhotos').select(['id']).where({ vehicleId });
}

export function insertVehiclePhoto(trx, photo) {
  return trx('vehiclePhotos').insert(photo);
}

// The car id is part of the WHERE: a photo of another car is never found.
export function findPhoto(trx, vehicleId, photoId) {
  return trx('vehiclePhotos').where({ id: photoId, vehicleId }).first();
}

export function findFirstPhoto(trx, vehicleId) {
  return trx('vehiclePhotos').where({ vehicleId }).orderBy(['sortOrder', 'id']).first();
}

export function removePhoto(trx, photoId) {
  return trx('vehiclePhotos').where({ id: photoId }).delete();
}

export function clearCover(trx, vehicleId) {
  return trx('vehiclePhotos').where({ vehicleId }).update({ isCover: false });
}

export function setCover(trx, photoId) {
  return trx('vehiclePhotos').where({ id: photoId }).update({ isCover: true });
}
