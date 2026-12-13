import { createHash, randomBytes } from 'node:crypto';
import { LIMITS } from '@v360/shared/constants';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALGORITHM = 'HS256';

function toSeconds(milliseconds) {
  return Math.floor(milliseconds / 1000);
}

export function signAccessToken(user, now = Date.now()) {
  const issuedAt = toSeconds(now);
  const payload = {
    userId: user.id,
    role: user.role,
    branchId: user.branchId,
    iat: issuedAt,
    exp: issuedAt + LIMITS.ACCESS_TOKEN_MINUTES * 60,
  };

  return jwt.sign(payload, env.jwtAccessSecret, { algorithm: ALGORITHM });
}

export function verifyAccessToken(token, now = Date.now()) {
  return jwt.verify(token, env.jwtAccessSecret, {
    algorithms: [ALGORITHM],
    clockTimestamp: toSeconds(now),
  });
}

// Random token for refresh cookies and password reset links
export function createRandomToken() {
  return randomBytes(32).toString('hex');
}

// Store only the SHA-256 hash in the database
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}
