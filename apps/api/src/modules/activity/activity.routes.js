import { ROLE } from '@v360/shared/constants';
import { activityListSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { findLogWords } from './activity.repository.js';
import { listActivity } from './activity.service.js';

// Admin only, read only (FR-AD-06 and UC-36).
export const activityRouter = Router();
activityRouter.use(authenticate, requireRole(ROLE.ADMIN));

activityRouter.get('/', validate(activityListSchema, 'query'), async (req, res) => {
  res.json(await listActivity(req.valid.query));
});

activityRouter.get('/words', async (req, res) => {
  res.json({ data: await findLogWords() });
});
