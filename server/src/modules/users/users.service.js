import { ROLE } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { hashPassword } from '../../lib/password.js';
import { createRandomToken } from '../../lib/tokens.js';
import { requestPasswordReset } from '../auth/password.service.js';

const USER_COLUMNS = ['id', 'name', 'email', 'phone', 'role', 'branchId', 'isActive'];

const SORT_COLUMNS = {
  name: 'users.name',
  role: 'users.role',
  branch: 'branches.name',
  status: 'users.isActive',
};

function buildUserFilterQuery(filters) {
  const query = db('users');

  if (filters.role) {
    query.where('users.role', filters.role);
  }

  if (filters.branchId) {
    query.where('users.branchId', filters.branchId);
  }

  if (filters.active) {
    query.where('users.isActive', filters.active === 'yes');
  }

  if (filters.search) {
    query.where((group) => {
      group
        .whereILike('users.name', `%${filters.search}%`)
        .orWhereILike('users.email', `%${filters.search}%`);
    });
  }

  return query;
}

export async function listUsers(filters) {
  const countRow = await buildUserFilterQuery(filters).count('users.id as total').first();
  const total = countRow.total;

  const selectedColumns = [];
  for (const column of USER_COLUMNS) {
    selectedColumns.push(`users.${column}`);
  }
  selectedColumns.push('branches.name as branchName');

  // The id comes last, so people with the same role or branch keep the same order on every page.
  const order = [{ column: 'users.id' }];
  if (filters.sort) {
    order.unshift({
      column: SORT_COLUMNS[filters.sort],
      order: filters.dir ?? 'asc',
      nulls: 'last',
    });
  }

  const users = await buildUserFilterQuery(filters)
    .leftJoin('branches', 'branches.id', 'users.branchId')
    .select(selectedColumns)
    .orderBy(order)
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);

  const totalPages = Math.ceil(total / filters.limit);

  return {
    data: users,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: total,
      totalPages: totalPages,
    },
  };
}

function logUserChange(trx, admin, action, userId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action: action,
    entityType: 'user',
    entityId: userId,
    oldValue: oldValue,
    newValue: newValue,
  });
}

function pickLogValues(user) {
  return {
    role: user.role,
    branchId: user.branchId,
    isActive: user.isActive,
  };
}

async function sendSetPasswordLink(email) {
  try {
    await requestPasswordReset(email);
  } catch (error) {
    console.error('The set-password e-mail could not be sent.', error);
  }
}

export async function createUser(admin, form) {
  const passwordHash = await hashPassword(createRandomToken().slice(0, 40));

  let branchId = null;
  if (form.branchId !== undefined) {
    branchId = form.branchId;
  }

  const user = await db.transaction(async (trx) => {
    const [saved] = await trx('users')
      .insert({
        ...form,
        branchId: branchId,
        passwordHash: passwordHash,
      })
      .returning(USER_COLUMNS);

    await logUserChange(trx, admin, 'user_created', saved.id, undefined, pickLogValues(saved));
    return saved;
  });

  await sendSetPasswordLink(user.email);
  return user;
}

async function refuseLastAdmin(trx, user, staysActiveAdmin) {
  if (user.role !== ROLE.ADMIN || !user.isActive || staysActiveAdmin) {
    return;
  }

  const admins = await trx('users')
    .select(['id'])
    .where({ role: ROLE.ADMIN, isActive: true })
    .forUpdate();

  if (admins.length === 1) {
    throw new ApiError(409, 'This is the last active admin, so it must stay an active admin.');
  }
}

async function changeUser(admin, userId, changes, action) {
  return db.transaction(async (trx) => {
    const user = await trx('users').select(USER_COLUMNS).where({ id: userId }).forUpdate().first();

    if (!user) {
      throw new ApiError(404, 'This user does not exist.');
    }

    const next = { ...user, ...changes };
    const staysActiveAdmin = next.role === ROLE.ADMIN && next.isActive;
    await refuseLastAdmin(trx, user, staysActiveAdmin);

    const [saved] = await trx('users')
      .where({ id: userId })
      .update({ ...changes, updatedAt: trx.fn.now() })
      .returning(USER_COLUMNS);

    await logUserChange(trx, admin, action, userId, pickLogValues(user), pickLogValues(saved));

    const isAccessChanged =
      user.role !== saved.role || user.branchId !== saved.branchId || !saved.isActive;

    if (isAccessChanged) {
      await trx('refreshTokens')
        .where({ userId: userId, revokedAt: null })
        .update({ revokedAt: new Date() });
    }

    return saved;
  });
}

export function editUser(admin, userId, form) {
  let branchId = null;
  if (form.branchId !== undefined) {
    branchId = form.branchId;
  }

  return changeUser(admin, userId, { ...form, branchId: branchId }, 'user_edited');
}

export function setUserActive(admin, userId, isActive) {
  let action = 'user_deactivated';
  if (isActive) {
    action = 'user_reactivated';
  }

  return changeUser(admin, userId, { isActive: isActive }, action);
}
