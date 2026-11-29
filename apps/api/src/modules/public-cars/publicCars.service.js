import { ApiError } from '../../lib/ApiError.js';
import { findPhotos } from '../inspections/inspections.repository.js';
import { findVehiclePhotos } from '../vehicles/vehicles.repository.js';
import {
  countListedCars,
  findApprovedInspection,
  findListedCar,
  findListedCars,
  findReportResults,
} from './publicCars.repository.js';

// FR-CU-01 to FR-CU-03: one page of the list, and how many cars match.
export async function listCars(filters) {
  const total = await countListedCars(filters);
  const cars = await findListedCars(filters);
  const totalPages = Math.ceil(total / filters.limit);
  return { data: cars, meta: { page: filters.page, limit: filters.limit, total, totalPages } };
}

// A car that is not listed, deleted or unknown gives the same answer, so nobody learns which.
export async function loadListedCar(vehicleId) {
  const car = await findListedCar(vehicleId);
  if (!car) throw new ApiError(404, 'This car is not for sale.');
  return car;
}

// FR-CU-04: the first photo is the cover.
export async function getCar(vehicleId) {
  const car = await loadListedCar(vehicleId);
  return { ...car, photos: await findVehiclePhotos(vehicleId) };
}

// FR-CU-05. Assumption: the public report leaves out the inspector's name.
export async function getCarReport(vehicleId) {
  await loadListedCar(vehicleId);
  const inspection = await findApprovedInspection(vehicleId);
  if (!inspection) throw new ApiError(404, 'No inspection report yet.');

  return {
    inspectedAt: inspection.submittedAt,
    mileageKm: inspection.mileageKm,
    documentsVerified: inspection.documentsVerified,
    damageNotes: inspection.damageNotes,
    results: await findReportResults(inspection.id),
    photos: await findPhotos(inspection.id),
  };
}
