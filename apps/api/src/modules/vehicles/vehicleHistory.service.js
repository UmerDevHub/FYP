import { ROLE } from '@v360/shared/constants';
import { ApiError } from '../../lib/ApiError.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import {
  findInspectionHistory,
  findPriceHistory,
  findStatusHistory,
} from './vehicleHistory.repository.js';
import { findVehicleById } from './vehicles.repository.js';

// UC-19 1a: sales staff see only their own branch. A branch manager or an admin may read the
// history of every branch.
function checkHistoryAccess(user, vehicle) {
  if (user.role === ROLE.BRANCH_MANAGER || user.role === ROLE.ADMIN) return;
  assertBranchAccess(user, vehicle.branchId);
}

function addType(rows, type) {
  return rows.map((row) => ({ ...row, type, key: `${type}-${row.id}` }));
}

// FR-AC-03 and UC-19: status changes, inspections and price changes, in time order.
export async function getVehicleHistory(user, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);
  if (!vehicle) throw new ApiError(404, 'This car does not exist.');
  checkHistoryAccess(user, vehicle);

  const changes = [
    ...addType(await findStatusHistory(vehicleId), 'status'),
    ...addType(await findInspectionHistory(vehicleId), 'inspection'),
    ...addType(await findPriceHistory(vehicleId), 'price'),
  ];
  changes.sort((first, second) => first.createdAt - second.createdAt);
  const { make, model, year, registrationNo, status } = vehicle;
  return { vehicle: { id: vehicleId, make, model, year, registrationNo, status }, changes };
}
