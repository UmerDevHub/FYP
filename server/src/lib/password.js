import { LIMITS } from '@v360/shared/constants';
import bcrypt from 'bcryptjs';

export function hashPassword(password) {
  return bcrypt.hash(password, LIMITS.BCRYPT_COST);
}

export function isPasswordCorrect(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}
