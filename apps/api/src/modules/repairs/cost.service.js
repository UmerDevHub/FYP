import { ApiError } from '../../lib/ApiError.js';
import { loadVehicle } from '../vehicles/vehicleListing.service.js';
import { findAcquisitionCost } from './cost.repository.js';

// FR-AC-08: the purchase price (only of a car that was purchased) plus the repair costs. The
// database adds the money. Only the manager of the branch sees it.
export async function getAcquisitionCost(manager, vehicleId) {
  await loadVehicle(manager, vehicleId);
  const cost = await findAcquisitionCost(vehicleId);
  if (!cost) throw new ApiError(404, 'This car is not approved yet, so it has no cost.');
  return cost;
}
