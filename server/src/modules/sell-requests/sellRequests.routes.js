import { ROLE } from '@v360/shared/constants';
import {
  idParamSchema,
  rejectSellRequestSchema,
  sellRequestListSchema,
  sellRequestSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import {
  acceptSellRequest,
  createSellRequest,
  getSellRequestWithTimeline,
  listBranchSellRequests,
  listMySellRequests,
  rejectSellRequest,
} from './sellRequests.service.js';

export const sellRequestsRouter = Router();
sellRequestsRouter.use(authenticate);

sellRequestsRouter.post(
  '/',
  requireRole(ROLE.CUSTOMER),
  validate(sellRequestSchema),
  async (req, res) => {
    const created = await createSellRequest(req.user.id, req.valid.body);
    res.status(201).json({ data: created });
  },
);

sellRequestsRouter.get('/mine', requireRole(ROLE.CUSTOMER), async (req, res) => {
  const requests = await listMySellRequests(req.user.id);
  res.json({ data: requests });
});

sellRequestsRouter.get(
  '/',
  requireRole(ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER),
  validate(sellRequestListSchema, 'query'),
  async (req, res) => {
    const requests = await listBranchSellRequests(req.user, req.valid.query.status);
    res.json({ data: requests });
  },
);

sellRequestsRouter.get('/:id', validate(idParamSchema, 'params'), async (req, res) => {
  const request = await getSellRequestWithTimeline(req.user, req.valid.params.id);
  res.json({ data: request });
});

sellRequestsRouter.post(
  '/:id/accept',
  requireRole(ROLE.BRANCH_MANAGER),
  validate(idParamSchema, 'params'),
  async (req, res) => {
    const updated = await acceptSellRequest(req.user, req.valid.params.id);
    res.json({ data: updated });
  },
);

sellRequestsRouter.post(
  '/:id/reject',
  requireRole(ROLE.BRANCH_MANAGER),
  validate(idParamSchema, 'params'),
  validate(rejectSellRequestSchema),
  async (req, res) => {
    const { id } = req.valid.params;
    const updated = await rejectSellRequest(req.user, id, req.valid.body.reason);
    res.json({ data: updated });
  },
);
