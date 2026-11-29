import { ROLE } from '@v360/shared/constants';
import { activeSchema, branchSchema, idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { findActiveBranches, findAllBranches } from './branches.repository.js';
import { createBranch, editBranch, setBranchActive } from './branches.service.js';

export const branchesRouter = Router();

const onlyAdmin = requireRole(ROLE.ADMIN);
const readId = validate(idParamSchema, 'params');

// Public: the sell request form and the filters need the list of branches.
branchesRouter.get('/', async (req, res) => {
  const branches = await findActiveBranches();
  res.json({ data: branches });
});

// Admin: every branch, also the inactive ones (UC-34).
branchesRouter.get('/all', authenticate, onlyAdmin, async (req, res) => {
  res.json({ data: await findAllBranches() });
});

branchesRouter.post('/', authenticate, onlyAdmin, validate(branchSchema), async (req, res) => {
  res.status(201).json({ data: await createBranch(req.user, req.valid.body) });
});

branchesRouter.patch(
  '/:id',
  authenticate,
  onlyAdmin,
  readId,
  validate(branchSchema),
  async (req, res) => {
    res.json({ data: await editBranch(req.user, req.valid.params.id, req.valid.body) });
  },
);

branchesRouter.patch(
  '/:id/active',
  authenticate,
  onlyAdmin,
  readId,
  validate(activeSchema),
  async (req, res) => {
    const { isActive } = req.valid.body;
    res.json({ data: await setBranchActive(req.user, req.valid.params.id, isActive) });
  },
);
