import { LIMITS } from '@v360/shared/constants';
import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../lib/ApiError.js';

function createRateLimit(requests, minutes) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: requests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(
        new ApiError(429, `Too many attempts from this address. Try again in ${minutes} minutes.`),
      );
    },
  });
}

export function createAuthRateLimit() {
  return createRateLimit(LIMITS.AUTH_RATE_LIMIT_REQUESTS, LIMITS.AUTH_RATE_LIMIT_MINUTES);
}

export function createUploadRateLimit() {
  return createRateLimit(LIMITS.UPLOAD_RATE_LIMIT_REQUESTS, LIMITS.UPLOAD_RATE_LIMIT_MINUTES);
}
