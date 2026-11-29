import { loadListedCar } from '../public-cars/publicCars.service.js';
import { findFavourites, insertFavourite, removeFavourite } from './favourites.repository.js';

// FR-CU-07 and UC-07: the saved cars of one customer. Only a listed car can be saved.
export function listFavourites(customerId) {
  return findFavourites(customerId);
}

export async function saveFavourite(customerId, vehicleId) {
  await loadListedCar(vehicleId);
  await insertFavourite(customerId, vehicleId);
  return findFavourites(customerId);
}

export async function deleteFavourite(customerId, vehicleId) {
  await removeFavourite(customerId, vehicleId);
  return findFavourites(customerId);
}
