import { randomInt } from 'node:crypto';
import { LIMITS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { sendEmail } from '../../lib/mailer.js';
import { hashPassword, isPasswordCorrect } from '../../lib/password.js';
import { hashToken } from '../../lib/tokens.js';

const MINUTE = 60 * 1000;
const SECOND = 1000;
const CODE_SENT_MESSAGE = 'If this e-mail is registered, a code has been sent.';
const WRONG_CODE_MESSAGE = 'This code is not right or has expired. Ask for a new one.';
const TOO_MANY_TRIES_MESSAGE = 'Too many wrong codes. Ask for a new one.';

function writeResetEmail(code) {
  return [
    'Someone asked to reset the password of your Vehicle 360 account.',
    `Your code is: ${code}`,
    `It works for ${LIMITS.RESET_CODE_MINUTES} minutes. Do not share it with anyone.`,
    'If you did not ask for this, you can ignore this e-mail.',
  ].join('\n');
}

// The code is saved as a hash, together with the user, so two users can have the same code.
function hashCode(userId, code) {
  return hashToken(`${userId}:${code}`);
}

export async function requestPasswordReset(email, now = Date.now()) {
  const user = await db('users')
    .select(['id', 'email'])
    .where({ email: email, isActive: true })
    .first();

  if (!user) {
    return CODE_SENT_MESSAGE;
  }

  // A second code within a minute is not sent: nobody can use this to fill a mailbox.
  const lastReset = await db('passwordResets')
    .where({ userId: user.id })
    .orderBy('createdAt', 'desc')
    .first();
  if (lastReset) {
    const secondsAgo = (now - new Date(lastReset.createdAt).getTime()) / SECOND;
    if (secondsAgo < LIMITS.RESET_CODE_RESEND_SECONDS) {
      return CODE_SENT_MESSAGE;
    }
  }

  const code = String(randomInt(100000, 1000000));

  await db.transaction(async (trx) => {
    // Only the newest code works
    await trx('passwordResets')
      .where({ userId: user.id, usedAt: null })
      .update({ usedAt: new Date(now) });

    await trx('passwordResets').insert({
      userId: user.id,
      tokenHash: hashCode(user.id, code),
      expiresAt: new Date(now + LIMITS.RESET_CODE_MINUTES * MINUTE),
    });
  });

  try {
    await sendEmail({
      to: user.email,
      subject: 'Your Vehicle 360 password reset code',
      text: writeResetEmail(code),
    });
  } catch (error) {
    console.error('The reset e-mail could not be sent.', error);
  }

  return CODE_SENT_MESSAGE;
}

export async function resetPassword(form, now = Date.now()) {
  const user = await db('users')
    .select(['id'])
    .where({ email: form.email, isActive: true })
    .first();

  if (!user) {
    throw new ApiError(400, WRONG_CODE_MESSAGE);
  }

  const passwordHash = await hashPassword(form.password);

  const result = await db.transaction(async (trx) => {
    // The newest code of this user that is still open
    const passwordReset = await trx('passwordResets')
      .where({ userId: user.id, usedAt: null })
      .orderBy('createdAt', 'desc')
      .forUpdate()
      .first();

    if (!passwordReset || new Date(passwordReset.expiresAt).getTime() <= now) {
      return WRONG_CODE_MESSAGE;
    }

    if (passwordReset.attempts >= LIMITS.RESET_CODE_TRIES) {
      return TOO_MANY_TRIES_MESSAGE;
    }

    if (passwordReset.tokenHash !== hashCode(user.id, form.code)) {
      await trx('passwordResets')
        .where({ id: passwordReset.id })
        .update({ attempts: passwordReset.attempts + 1 });
      return WRONG_CODE_MESSAGE;
    }

    await trx('users')
      .where({ id: user.id })
      .update({ passwordHash: passwordHash, updatedAt: trx.fn.now() });

    await trx('passwordResets')
      .where({ id: passwordReset.id })
      .update({ usedAt: new Date(now) });

    // Log out every active session of this user
    await trx('refreshTokens')
      .where({ userId: user.id, revokedAt: null })
      .update({ revokedAt: new Date(now) });

    return null;
  });

  if (result) {
    throw new ApiError(400, result);
  }

  return 'Your password has been changed. Log in with your new password.';
}

export async function changePassword(userId, form, currentRefreshToken, now = Date.now()) {
  const user = await db('users').select(['passwordHash']).where({ id: userId }).first();
  const isOldPasswordRight = await isPasswordCorrect(form.oldPassword, user.passwordHash);

  if (!isOldPasswordRight) {
    throw new ApiError(400, 'Your old password is not right.');
  }

  let keptToken = '';
  if (currentRefreshToken) {
    keptToken = currentRefreshToken;
  }
  const keptTokenHash = hashToken(keptToken);
  const passwordHash = await hashPassword(form.newPassword);

  await db.transaction(async (trx) => {
    await trx('users')
      .where({ id: userId })
      .update({ passwordHash: passwordHash, updatedAt: trx.fn.now() });

    // Keep the current device logged in and revoke other sessions
    await trx('refreshTokens')
      .where({ userId: userId, revokedAt: null })
      .whereNot({ tokenHash: keptTokenHash })
      .update({ revokedAt: new Date(now) });
  });

  return 'Your password has been changed.';
}
