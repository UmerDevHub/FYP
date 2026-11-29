import { ROLE } from '@v360/shared/constants';
import { completeRepairsSchema, idParamSchema, repairCostSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { getAcquisitionCost } from './cost.service.js';
import { addRepair, completeRepairs, listRepairs } from './repairs.service.js';

// Every address starts with /api/vehicles/:id/repairs. mergeParams lets this router read that id.
export const repairsRouter = Router({ mergeParams: true });

const onlyManager = requireRole(ROLE.BRANCH_MANAGER);
const readId = validate(idParamSchema, 'params');

// The manager of the branch: the repair items and their total.
repairsRouter.get('/', authenticate, onlyManager, readId, async (req, res) => {
  res.json({ data: await listRepairs(req.user, req.valid.params.id) });
});

// The manager of the branch: what the car cost so far (FR-AC-08).
repairsRouter.get('/cost', authenticate, onlyManager, readId, async (req, res) => {
  res.json({ data: await getAcquisitionCost(req.user, req.valid.params.id) });
});

// The manager of the branch: add one repair item.
repairsRouter.post(
  '/',
  authenticate,
  onlyManager,
  readId,
  validate(repairCostSchema),
  async (req, res) => {
    const repairs = await addRepair(req.user, req.valid.params.id, req.valid.body);
    res.status(201).json({ data: repairs });
  },
);

// The manager of the branch: the work is complete and the car is listed.
repairsRouter.post(
  '/complete',
  authenticate,
  onlyManager,
  readId,
  validate(completeRepairsSchema),
  async (req, res) => {
    const { confirmNoWork } = req.valid.body;
    res.json({ data: await completeRepairs(req.user, req.valid.params.id, confirmNoWork) });
  },
);
