import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { activeSchema, branchSchema, idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';

export const branchesRouter = Router();

const ADMIN_COLUMNS = ['id', 'name', 'city', 'address', 'phone', 'isActive'];
const onlyAdmin = requireRole(ROLE.ADMIN);
const readId = validate(idParamSchema, 'params');

function logBranchChange(trx, admin, action, branchId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action: action,
    entityType: 'branch',
    entityId: branchId,
    oldValue: oldValue,
    newValue: newValue,
  });
}

async function updateBranchWithLog(trx, admin, branchId, changes, action) {
  const branch = await trx('branches')
    .select(ADMIN_COLUMNS)
    .where({ id: branchId })
    .forUpdate()
    .first();

  if (!branch) {
    throw new ApiError(404, 'This branch does not exist.');
  }

  const [saved] = await trx('branches')
    .where({ id: branchId })
    .update(changes)
    .returning(ADMIN_COLUMNS);

  await logBranchChange(trx, admin, action, branchId, branch, saved);
  return saved;
}

// Anyone may read these: the website shows where a branch is and how to call it.
branchesRouter.get('/', async (req, res) => {
  const branches = await db('branches')
    .select(['id', 'name', 'city', 'address', 'phone'])
    .where({ isActive: true })
    .orderBy('id');

  res.json({ data: branches });
});

branchesRouter.get('/all', authenticate, onlyAdmin, async (req, res) => {
  const branches = await db('branches').select(ADMIN_COLUMNS).orderBy('id');
  res.json({ data: branches });
});

branchesRouter.post('/', authenticate, onlyAdmin, validate(branchSchema), async (req, res) => {
  const branch = await db.transaction(async (trx) => {
    const [saved] = await trx('branches').insert(req.valid.body).returning(ADMIN_COLUMNS);
    await logBranchChange(trx, req.user, 'branch_created', saved.id, undefined, saved);
    return saved;
  });

  res.status(201).json({ data: branch });
});

branchesRouter.patch(
  '/:id',
  authenticate,
  onlyAdmin,
  readId,
  validate(branchSchema),
  async (req, res) => {
    const branchId = req.valid.params.id;
    const saved = await db.transaction((trx) => {
      return updateBranchWithLog(trx, req.user, branchId, req.valid.body, 'branch_edited');
    });

    res.json({ data: saved });
  },
);

branchesRouter.patch(
  '/:id/active',
  authenticate,
  onlyAdmin,
  readId,
  validate(activeSchema),
  async (req, res) => {
    const branchId = req.valid.params.id;
    const { isActive } = req.valid.body;

    const saved = await db.transaction(async (trx) => {
      let action = 'branch_reactivated';

      if (!isActive) {
        action = 'branch_deactivated';
        const row = await trx('vehicles')
          .where({ branchId: branchId, isDeleted: false })
          .whereNotIn('status', [VEHICLE_STATUS.DELIVERED, VEHICLE_STATUS.REJECTED])
          .count('id as total')
          .first();

        if (row.total > 0) {
          throw new ApiError(409, `This branch has ${row.total} active cars, so it stays active.`);
        }
      }

      return updateBranchWithLog(trx, req.user, branchId, { isActive: isActive }, action);
    });

    res.json({ data: saved });
  },
);
