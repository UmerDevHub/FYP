import { randomUUID } from 'node:crypto';
import { LIMITS, ROLE } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { hashPassword, isPasswordCorrect } from '../../lib/password.js';
import { createRandomToken, hashToken, signAccessToken } from '../../lib/tokens.js';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
export const PUBLIC_USER_COLUMNS = ['id', 'name', 'email', 'phone', 'role', 'branchId'];
// The profile page also shows since when the person has an account.
const MY_DETAILS_COLUMNS = [...PUBLIC_USER_COLUMNS, 'createdAt'];
const WRONG_LOGIN_MESSAGE = 'The e-mail or password is not right.';

// Used when an email is not found so login timing stays consistent
const FAKE_PASSWORD_HASH = await hashPassword('no-account-has-this-password');

export async function startSession(trx, user, now, familyId = randomUUID()) {
  const refreshToken = createRandomToken();
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(now + LIMITS.REFRESH_TOKEN_DAYS * DAY);

  await trx('refreshTokens').insert({
    userId: user.id,
    tokenHash: tokenHash,
    familyId: familyId,
    expiresAt: expiresAt,
  });

  const accessToken = signAccessToken(user, now);
  return {
    user: user,
    accessToken: accessToken,
    refreshToken: refreshToken,
  };
}

export async function registerCustomer(form, now = Date.now()) {
  const passwordHash = await hashPassword(form.password);

  return db.transaction(async (trx) => {
    const [user] = await trx('users')
      .insert({
        name: form.name,
        email: form.email,
        phone: form.phone,
        passwordHash: passwordHash,
        role: ROLE.CUSTOMER,
      })
      .returning(PUBLIC_USER_COLUMNS);

    return startSession(trx, user, now);
  });
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    branchId: user.branchId,
  };
}

function isLocked(user, now) {
  if (user.lockedUntil === null) {
    return false;
  }

  return new Date(user.lockedUntil).getTime() > now;
}

function createLockedError(lockedUntil, now) {
  const minutesLeft = Math.ceil((new Date(lockedUntil).getTime() - now) / MINUTE);

  let unit = 'minutes';
  if (minutesLeft === 1) {
    unit = 'minute';
  }

  return new ApiError(
    429,
    `Too many wrong passwords. This account is locked. Try again in ${minutesLeft} ${unit}.`,
  );
}

async function recordWrongPassword(userId, now) {
  const [updated] = await db('users')
    .where({ id: userId })
    .increment('failedLogins', 1)
    .returning(['failedLogins']);

  if (updated.failedLogins >= LIMITS.FAILED_LOGINS_BEFORE_LOCK) {
    await db('users')
      .where({ id: userId })
      .update({
        failedLogins: 0,
        lockedUntil: new Date(now + LIMITS.LOCK_MINUTES * MINUTE),
      });
  }
}

export async function logInUser(form, now = Date.now()) {
  const user = await db('users')
    .select([...PUBLIC_USER_COLUMNS, 'passwordHash', 'isActive', 'failedLogins', 'lockedUntil'])
    .where({ email: form.email })
    .first();

  if (!user) {
    await isPasswordCorrect(form.password, FAKE_PASSWORD_HASH);
    throw new ApiError(401, WRONG_LOGIN_MESSAGE);
  }

  if (isLocked(user, now)) {
    throw createLockedError(user.lockedUntil, now);
  }

  const isCorrect = await isPasswordCorrect(form.password, user.passwordHash);
  if (!isCorrect) {
    await recordWrongPassword(user.id, now);
  }

  if (!isCorrect || !user.isActive) {
    throw new ApiError(401, WRONG_LOGIN_MESSAGE);
  }

  await db('users').where({ id: user.id }).update({
    failedLogins: 0,
    lockedUntil: null,
  });

  return db.transaction((trx) => {
    return startSession(trx, toPublicUser(user), now);
  });
}

async function rotateRefreshToken(trx, refreshToken, now) {
  const tokenHash = hashToken(refreshToken);
  const stored = await trx('refreshTokens').where({ tokenHash: tokenHash }).forUpdate().first();

  if (!stored) {
    return null;
  }

  // If a previously rotated token is reused, revoke the whole token family
  if (stored.revokedAt !== null) {
    await trx('refreshTokens')
      .where({ familyId: stored.familyId, revokedAt: null })
      .update({ revokedAt: new Date(now) });
    return null;
  }

  if (new Date(stored.expiresAt).getTime() <= now) {
    return null;
  }

  const user = await trx('users')
    .select(PUBLIC_USER_COLUMNS)
    .where({ id: stored.userId, isActive: true })
    .first();

  if (!user) {
    await trx('refreshTokens')
      .where({ familyId: stored.familyId, revokedAt: null })
      .update({ revokedAt: new Date(now) });
    return null;
  }

  await trx('refreshTokens')
    .where({ id: stored.id })
    .update({ revokedAt: new Date(now) });

  return startSession(trx, user, now, stored.familyId);
}

export async function refreshSession(refreshToken, now = Date.now()) {
  if (!refreshToken) {
    throw new ApiError(401, 'Your session has ended. Log in again.');
  }

  const session = await db.transaction((trx) => {
    return rotateRefreshToken(trx, refreshToken, now);
  });

  if (!session) {
    throw new ApiError(401, 'Your session has ended. Log in again.');
  }

  return session;
}

export async function logOut(refreshToken, now = Date.now()) {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashToken(refreshToken);
  await db.transaction(async (trx) => {
    const stored = await trx('refreshTokens').where({ tokenHash: tokenHash }).forUpdate().first();

    if (stored && stored.revokedAt === null) {
      await trx('refreshTokens')
        .where({ id: stored.id })
        .update({ revokedAt: new Date(now) });
    }
  });
}

export function getMyDetails(userId) {
  return db('users').select(MY_DETAILS_COLUMNS).where({ id: userId }).first();
}

export async function updateMyDetails(userId, details) {
  const [user] = await db('users')
    .where({ id: userId })
    .update({
      name: details.name,
      phone: details.phone,
      updatedAt: db.fn.now(),
    })
    .returning(MY_DETAILS_COLUMNS);

  return user;
}
