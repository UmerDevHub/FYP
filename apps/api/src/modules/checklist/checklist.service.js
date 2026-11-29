import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { insertItem, lockAllItems, updateItem } from './checklist.repository.js';

function logItemChange(trx, admin, action, itemId, oldValue, newValue) {
  return logActivity(trx, {
    userId: admin.id,
    action,
    entityType: 'checklistItem',
    entityId: itemId,
    oldValue,
    newValue,
  });
}

function findItem(items, itemId) {
  const item = items.find((existing) => existing.id === itemId);
  if (!item) throw new ApiError(404, 'This check does not exist.');
  return item;
}

// FR-IN-11: a new check goes to the end of the list.
export function addItem(admin, form) {
  return db.transaction(async (trx) => {
    const items = await lockAllItems(trx);
    let lastPlace = 0;
    if (items.length > 0) {
      lastPlace = items[items.length - 1].sortOrder;
    }
    const item = await insertItem(trx, { ...form, sortOrder: lastPlace + 1 });
    await logItemChange(trx, admin, 'check_added', item.id, undefined, item);
    return item;
  });
}

// The name, the category, or on and off. A check that is off does not appear in new inspections;
// earlier inspections keep their results (inspections.service.js).
export function changeItem(admin, itemId, changes, action) {
  return db.transaction(async (trx) => {
    const item = findItem(await lockAllItems(trx), itemId);
    const saved = await updateItem(trx, itemId, changes);
    await logItemChange(trx, admin, action, itemId, item, saved);
    return saved;
  });
}

// Moves a check one place up or down by swapping it with its neighbour.
export async function moveItem(admin, itemId, direction) {
  await db.transaction(async (trx) => {
    const items = await lockAllItems(trx);
    const item = findItem(items, itemId);
    const place = items.indexOf(item);
    let otherPlace = place + 1;
    if (direction === 'up') {
      otherPlace = place - 1;
    }
    const other = items[otherPlace];
    // The first check cannot go up and the last one cannot go down.
    if (!other) return;

    await updateItem(trx, item.id, { sortOrder: other.sortOrder });
    await updateItem(trx, other.id, { sortOrder: item.sortOrder });
    await logItemChange(trx, admin, 'check_moved', itemId, undefined, { direction });
  });
}
