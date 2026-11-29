import { ROLE } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { hashPassword } from '../../lib/password.js';
import { createRandomToken } from '../../lib/tokens.js';
import { revokeAllRefreshTokens } from '../auth/auth.repository.js';
import { requestPasswordReset } from '../auth/password.service.js';
import {
  countUsers,
  findUsers,
  insertUser,
  lockActiveAdmins,
  lockUser,
  updateUser,
} from './users.repository.js';

export async function listUsers(filters) {
  const total = await countUsers(filters);
  const users = await findUsers(filters);
  const totalPages = Math.ceil(total / filters.limit);
  return { data: users, meta: { page: filters.page, limit: filters.limit, total, totalPages } };
}

function logUserChange(trx, admin, action, userId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action,
    entityType: 'user',
    entityId: userId,
    oldValue,
    newValue,
  });
}

// What the log keeps of a user: never the phone or the e-mail of a person (NFR-SC-08).
function pickLogValues(user) {
  return { role: user.role, branchId: user.branchId, isActive: user.isActive };
}

// FR-AD-01 and UC-33: the account starts with a random password that nobody knows. The new user
// gets an e-mail with a link to set their own.
export async function createUser(admin, form) {
  const passwordHash = await hashPassword(createRandomToken().slice(0, 40));
  const user = await db.transaction(async (trx) => {
    const saved = await insertUser(trx, {
      ...form,
      branchId: form.branchId ?? null,
      passwordHash,
    });
    await logUserChange(trx, admin, 'user_created', saved.id, undefined, pickLogValues(saved));
    return saved;
  });
  await sendSetPasswordLink(user.email);
  return user;
}

// FR-NT-02: the account exists even when the e-mail fails. "Forgot your password?" sends another.
async function sendSetPasswordLink(email) {
  try {
    await requestPasswordReset(email);
  } catch (error) {
    console.error('The set-password e-mail could not be sent.', error);
  }
}

// UC-33 3a: somebody must be able to manage the system.
async function refuseLastAdmin(trx, user, staysActiveAdmin) {
  if (user.role !== ROLE.ADMIN || !user.isActive || staysActiveAdmin) return;
  const admins = await lockActiveAdmins(trx);
  if (admins.length === 1) {
    throw new ApiError(409, 'This is the last active admin, so it must stay an active admin.');
  }
}

// Changes a user. Every login of the user ends, so an old role or branch stops working when the
// short access token runs out.
async function changeUser(admin, userId, changes, action) {
  return db.transaction(async (trx) => {
    const user = await lockUser(trx, userId);
    if (!user) throw new ApiError(404, 'This user does not exist.');

    const next = { ...user, ...changes };
    await refuseLastAdmin(trx, user, next.role === ROLE.ADMIN && next.isActive);

    const saved = await updateUser(trx, userId, changes);
    await logUserChange(trx, admin, action, userId, pickLogValues(user), pickLogValues(saved));

    const isAccessChanged =
      user.role !== saved.role || user.branchId !== saved.branchId || !saved.isActive;
    if (isAccessChanged) {
      await revokeAllRefreshTokens(trx, userId, new Date());
    }
    return saved;
  });
}

// FR-AD-01 and FR-AD-02.
export function editUser(admin, userId, form) {
  return changeUser(admin, userId, { ...form, branchId: form.branchId ?? null }, 'user_edited');
}

export function setUserActive(admin, userId, isActive) {
  let action = 'user_deactivated';
  if (isActive) {
    action = 'user_reactivated';
  }
  return changeUser(admin, userId, { isActive }, action);
}
