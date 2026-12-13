import { LIMITS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../lib/ApiError.js';
import { sendEmail } from '../../lib/mailer.js';
import { hashPassword, isPasswordCorrect } from '../../lib/password.js';
import { createRandomToken, hashToken } from '../../lib/tokens.js';

const MINUTE = 60 * 1000;
const LINK_SENT_MESSAGE = 'If this e-mail is registered, a link has been sent.';
const LINK_EXPIRED_MESSAGE = 'This link has expired. Ask for a new one.';

function writeResetEmail(link) {
  return [
    'Someone asked to reset the password of your Vehicle 360 account.',
    `To choose a new password, open this link within ${LIMITS.RESET_LINK_MINUTES} minutes:`,
    link,
    'If you did not ask for this, you can ignore this e-mail.',
  ].join('\n');
}

export async function requestPasswordReset(email, now = Date.now()) {
  const user = await db('users')
    .select(['id', 'email'])
    .where({ email: email, isActive: true })
    .first();

  if (user) {
    const token = createRandomToken();
    await db('passwordResets').insert({
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(now + LIMITS.RESET_LINK_MINUTES * MINUTE),
    });

    const link = `${env.webOrigin}/reset-password?token=${token}`;
    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Vehicle 360 password',
        text: writeResetEmail(link),
      });
    } catch (error) {
      console.error('The reset e-mail could not be sent.', error);
    }
  }

  return LINK_SENT_MESSAGE;
}

export async function resetPassword(form, now = Date.now()) {
  const passwordHash = await hashPassword(form.password);
  const tokenHash = hashToken(form.token);

  const isReset = await db.transaction(async (trx) => {
    const passwordReset = await trx('passwordResets')
      .where({ tokenHash: tokenHash })
      .forUpdate()
      .first();

    if (!passwordReset) {
      return false;
    }

    if (passwordReset.usedAt !== null) {
      return false;
    }

    if (new Date(passwordReset.expiresAt).getTime() <= now) {
      return false;
    }

    await trx('users')
      .where({ id: passwordReset.userId })
      .update({ passwordHash: passwordHash, updatedAt: trx.fn.now() });

    await trx('passwordResets').where({ id: passwordReset.id }).update({ usedAt: new Date(now) });

    // Log out every active session of this user
    await trx('refreshTokens')
      .where({ userId: passwordReset.userId, revokedAt: null })
      .update({ revokedAt: new Date(now) });

    return true;
  });

  if (!isReset) {
    throw new ApiError(400, LINK_EXPIRED_MESSAGE);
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
