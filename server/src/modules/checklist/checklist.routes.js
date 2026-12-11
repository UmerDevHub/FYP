import { ROLE } from '@v360/shared/constants';
import { activeSchema, checklistItemSchema, idParamSchema, moveSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';

export const checklistRouter = Router();
checklistRouter.use(authenticate, requireRole(ROLE.ADMIN));

const COLUMNS = ['id', 'category', 'name', 'sortOrder', 'isActive'];
const readId = validate(idParamSchema, 'params');

function findAllItems() {
  return db('checklistItems').select(COLUMNS).orderBy(['sortOrder', 'id']);
}

function lockAllItems(trx) {
  return trx('checklistItems').select(COLUMNS).orderBy(['sortOrder', 'id']).forUpdate();
}

function findItemInList(items, itemId) {
  for (const item of items) {
    if (item.id === itemId) {
      return item;
    }
  }

  throw new ApiError(404, 'This check does not exist.');
}

function logItemChange(trx, admin, action, itemId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action: action,
    entityType: 'checklistItem',
    entityId: itemId,
    oldValue: oldValue,
    newValue: newValue,
  });
}

async function changeItem(admin, itemId, changes, action) {
  return db.transaction(async (trx) => {
    const items = await lockAllItems(trx);
    const existing = findItemInList(items, itemId);

    const [saved] = await trx('checklistItems')
      .where({ id: itemId })
      .update(changes)
      .returning(COLUMNS);

    await logItemChange(trx, admin, action, itemId, existing, saved);
    return saved;
  });
}

checklistRouter.get('/', async (req, res) => {
  const items = await findAllItems();
  res.json({ data: items });
});

checklistRouter.post('/', validate(checklistItemSchema), async (req, res) => {
  const item = await db.transaction(async (trx) => {
    const items = await lockAllItems(trx);

    let lastPlace = 0;
    if (items.length > 0) {
      lastPlace = items[items.length - 1].sortOrder;
    }

    const [saved] = await trx('checklistItems')
      .insert({ ...req.valid.body, sortOrder: lastPlace + 1 })
      .returning(COLUMNS);

    await logItemChange(trx, req.user, 'check_added', saved.id, undefined, saved);
    return saved;
  });

  res.status(201).json({ data: item });
});

checklistRouter.patch('/:id', readId, validate(checklistItemSchema), async (req, res) => {
  const saved = await changeItem(req.user, req.valid.params.id, req.valid.body, 'check_edited');
  res.json({ data: saved });
});

checklistRouter.patch('/:id/active', readId, validate(activeSchema), async (req, res) => {
  const saved = await changeItem(
    req.user,
    req.valid.params.id,
    req.valid.body,
    'check_turned_on_or_off',
  );
  res.json({ data: saved });
});

checklistRouter.post('/:id/move', readId, validate(moveSchema), async (req, res) => {
  const itemId = req.valid.params.id;
  const direction = req.valid.body.direction;

  await db.transaction(async (trx) => {
    const items = await lockAllItems(trx);
    const item = findItemInList(items, itemId);
    const place = items.indexOf(item);

    let otherPlace = place + 1;
    if (direction === 'up') {
      otherPlace = place - 1;
    }

    const other = items[otherPlace];
    if (!other) {
      return;
    }

    await trx('checklistItems').where({ id: item.id }).update({ sortOrder: other.sortOrder });
    await trx('checklistItems').where({ id: other.id }).update({ sortOrder: item.sortOrder });
    await logItemChange(trx, req.user, 'check_moved', itemId, undefined, { direction: direction });
  });

  const items = await findAllItems();
  res.json({ data: items });
});
