import { db } from '../../config/db.js';

// SQL only. No seller data and no acquisition price: a stock list does not need them.
// Longest in stock first.
export function findStock(filters) {
  const query = db('vehicles')
    .join('branches', 'branches.id', 'vehicles.branchId')
    .where('vehicles.isDeleted', false)
    .select([
      'vehicles.id',
      'vehicles.registrationNo',
      'vehicles.make',
      'vehicles.model',
      'vehicles.year',
      'vehicles.status',
      'vehicles.receivedAt',
      'branches.name as branchName',
      'branches.city as branchCity',
    ]);
  if (filters.branchId) query.where('vehicles.branchId', filters.branchId);
  if (filters.status) query.where('vehicles.status', filters.status);
  if (filters.make) query.whereILike('vehicles.make', `%${filters.make}%`);
  return query.orderBy('vehicles.receivedAt', 'asc');
}
