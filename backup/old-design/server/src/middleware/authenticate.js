import { ApiError } from '../lib/ApiError.js';
import { verifyAccessToken } from '../lib/tokens.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'You need to log in first.');
  }

  const token = header.slice('Bearer '.length);

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'You need to log in first.');
  }

  req.user = {
    id: payload.userId,
    role: payload.role,
    branchId: payload.branchId,
  };

  next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'This page is not for your account.');
    }

    next();
  };
}
