import { VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';

// Public list: name the columns, so a new private column never leaks out.
export function findActiveBranches() {
  return db('branches').select(['id', 'name', 'city']).where({ isActive: true }).orderBy('id');
}

const ADMIN_COLUMNS = ['id', 'name', 'city', 'address', 'phone', 'isActive'];

export function findAllBranches() {
  return db('branches').select(ADMIN_COLUMNS).orderBy('id');
}

export async function insertBranch(trx, branch) {
  const [saved] = await trx('branches').insert(branch).returning(ADMIN_COLUMNS);
  return saved;
}

export function lockBranch(trx, branchId) {
  return trx('branches').select(ADMIN_COLUMNS).where({ id: branchId }).forUpdate().first();
}

export async function updateBranch(trx, branchId, changes) {
  const [saved] = await trx('branches')
    .where({ id: branchId })
    .update(changes)
    .returning(ADMIN_COLUMNS);
  return saved;
}

// Assumption: a car is active until it is delivered, rejected or deleted.
export async function countActiveVehicles(trx, branchId) {
  const row = await trx('vehicles')
    .where({ branchId, isDeleted: false })
    .whereNotIn('status', [VEHICLE_STATUS.DELIVERED, VEHICLE_STATUS.REJECTED])
    .count('id as total')
    .first();
  return row.total;
}
