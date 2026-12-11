import { ROLE } from '@v360/shared/constants';
import { completeRepairsSchema, idParamSchema, repairCostSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import {
  addRepair,
  completeRepairs,
  getAcquisitionCost,
  listRepairs,
} from './repairs.service.js';

export const repairsRouter = Router({ mergeParams: true });

const onlyManager = requireRole(ROLE.BRANCH_MANAGER);
const readId = validate(idParamSchema, 'params');

repairsRouter.get('/', authenticate, onlyManager, readId, async (req, res) => {
  const repairs = await listRepairs(req.user, req.valid.params.id);
  res.json({ data: repairs });
});

repairsRouter.get('/cost', authenticate, onlyManager, readId, async (req, res) => {
  const cost = await getAcquisitionCost(req.user, req.valid.params.id);
  res.json({ data: cost });
});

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

repairsRouter.post(
  '/complete',
  authenticate,
  onlyManager,
  readId,
  validate(completeRepairsSchema),
  async (req, res) => {
    const { confirmNoWork } = req.valid.body;
    const vehicle = await completeRepairs(req.user, req.valid.params.id, confirmNoWork);
    res.json({ data: vehicle });
  },
);
