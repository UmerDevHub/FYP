import { LIMITS } from '@v360/shared/constants';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateMeSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/authenticate.js';
import { createAuthRateLimit } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import {
  getMyDetails,
  logInUser,
  logOut,
  refreshSession,
  registerCustomer,
  updateMyDetails,
} from './auth.service.js';
import { changePassword, requestPasswordReset, resetPassword } from './password.service.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

let isProduction = false;
if (env.nodeEnv === 'production') {
  isProduction = true;
}

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  path: '/api/auth',
};

function setRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...REFRESH_COOKIE_OPTIONS,
    maxAge: LIMITS.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  });
}

function sendSession(res, session, statusCode = 200) {
  setRefreshCookie(res, session.refreshToken);
  res.status(statusCode).json({
    data: {
      accessToken: session.accessToken,
      user: session.user,
    },
  });
}

export function createAuthRouter() {
  const router = Router();
  const authRateLimit = createAuthRateLimit();

  router.post('/register', authRateLimit, validate(registerSchema), async (req, res) => {
    const session = await registerCustomer(req.valid.body);
    sendSession(res, session, 201);
  });

  router.post('/login', authRateLimit, validate(loginSchema), async (req, res) => {
    const session = await logInUser(req.valid.body);
    sendSession(res, session);
  });

  router.post('/refresh', async (req, res) => {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
    const session = await refreshSession(refreshToken);
    sendSession(res, session);
  });

  router.post('/logout', async (req, res) => {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
    await logOut(refreshToken);
    res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
    res.status(204).end();
  });

  router.post(
    '/forgot-password',
    authRateLimit,
    validate(forgotPasswordSchema),
    async (req, res) => {
      const message = await requestPasswordReset(req.valid.body.email);
      res.json({ data: { message } });
    },
  );

  router.post('/reset-password', authRateLimit, validate(resetPasswordSchema), async (req, res) => {
    const message = await resetPassword(req.valid.body);
    res.json({ data: { message } });
  });

  router.get('/me', authenticate, async (req, res) => {
    const user = await getMyDetails(req.user.id);
    res.json({ data: user });
  });

  router.patch('/me', authenticate, validate(updateMeSchema), async (req, res) => {
    const updatedUser = await updateMyDetails(req.user.id, req.valid.body);
    res.json({ data: updatedUser });
  });

  router.post(
    '/change-password',
    authenticate,
    validate(changePasswordSchema),
    async (req, res) => {
      const currentToken = req.cookies[REFRESH_COOKIE_NAME];
      const message = await changePassword(req.user.id, req.valid.body, currentToken);
      res.json({ data: { message } });
    },
  );

  return router;
}
