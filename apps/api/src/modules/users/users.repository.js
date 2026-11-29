import { ROLE } from '@v360/shared/constants';
import { db } from '../../config/db.js';

// SQL only. The password hash is never one of these columns.
const USER_COLUMNS = ['id', 'name', 'email', 'phone', 'role', 'branchId', 'isActive'];

function filterUsers(filters) {
  const query = db('users');
  if (filters.role) query.where('users.role', filters.role);
  if (filters.search) {
    query.where((group) => {
      group
        .whereILike('users.name', `%${filters.search}%`)
        .orWhereILike('users.email', `%${filters.search}%`);
    });
  }
  return query;
}

export async function countUsers(filters) {
  const row = await filterUsers(filters).count('users.id as total').first();
  return row.total;
}

export function findUsers(filters) {
  const columns = USER_COLUMNS.map((column) => `users.${column}`);
  return filterUsers(filters)
    .leftJoin('branches', 'branches.id', 'users.branchId')
    .select([...columns, 'branches.name as branchName'])
    .orderBy('users.id')
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);
}

export async function insertUser(trx, user) {
  const [saved] = await trx('users').insert(user).returning(USER_COLUMNS);
  return saved;
}

export function lockUser(trx, userId) {
  return trx('users').select(USER_COLUMNS).where({ id: userId }).forUpdate().first();
}

export async function updateUser(trx, userId, changes) {
  const [saved] = await trx('users')
    .where({ id: userId })
    .update({ ...changes, updatedAt: trx.fn.now() })
    .returning(USER_COLUMNS);
  return saved;
}

// Locks every active admin, so two admins cannot deactivate each other at the same moment.
export function lockActiveAdmins(trx) {
  return trx('users').select(['id']).where({ role: ROLE.ADMIN, isActive: true }).forUpdate();
}
