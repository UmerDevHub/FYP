import { ROLE } from '@v360/shared/constants';
import { ApiError } from './ApiError.js';

export function assertBranchAccess(user, branchId) {
  if (user.role === ROLE.ADMIN) {
    return;
  }

  const isStaff = user.role === ROLE.SALES_STAFF || user.role === ROLE.BRANCH_MANAGER;
  if (isStaff && user.branchId === branchId) {
    return;
  }

  throw new ApiError(403, 'This record belongs to another branch.');
}
