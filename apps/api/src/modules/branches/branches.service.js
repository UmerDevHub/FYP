import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import {
  countActiveVehicles,
  insertBranch,
  lockBranch,
  updateBranch,
} from './branches.repository.js';

function logBranchChange(trx, admin, action, branchId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action,
    entityType: 'branch',
    entityId: branchId,
    oldValue,
    newValue,
  });
}

// FR-AD-03 and UC-34.
export function createBranch(admin, form) {
  return db.transaction(async (trx) => {
    const branch = await insertBranch(trx, form);
    await logBranchChange(trx, admin, 'branch_created', branch.id, undefined, branch);
    return branch;
  });
}

async function changeBranch(trx, admin, branchId, changes, action) {
  const branch = await lockBranch(trx, branchId);
  if (!branch) throw new ApiError(404, 'This branch does not exist.');
  const saved = await updateBranch(trx, branchId, changes);
  await logBranchChange(trx, admin, action, branchId, branch, saved);
  return saved;
}

export function editBranch(admin, branchId, form) {
  return db.transaction((trx) => changeBranch(trx, admin, branchId, form, 'branch_edited'));
}

// UC-34 3a: a branch with active vehicles stays active.
export function setBranchActive(admin, branchId, isActive) {
  return db.transaction(async (trx) => {
    let action = 'branch_reactivated';
    if (!isActive) {
      action = 'branch_deactivated';
      const vehicleCount = await countActiveVehicles(trx, branchId);
      if (vehicleCount > 0) {
        throw new ApiError(409, `This branch has ${vehicleCount} active cars, so it stays active.`);
      }
    }
    return changeBranch(trx, admin, branchId, { isActive }, action);
  });
}
