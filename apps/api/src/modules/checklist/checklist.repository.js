import { db } from '../../config/db.js';

// SQL only.
const COLUMNS = ['id', 'category', 'name', 'sortOrder', 'isActive'];

export function findAllItems() {
  return db('checklistItems').select(COLUMNS).orderBy(['sortOrder', 'id']);
}

// Locks the whole list, so two changes of the order cannot mix.
export function lockAllItems(trx) {
  return trx('checklistItems').select(COLUMNS).orderBy(['sortOrder', 'id']).forUpdate();
}

export async function insertItem(trx, item) {
  const [saved] = await trx('checklistItems').insert(item).returning(COLUMNS);
  return saved;
}

export async function updateItem(trx, itemId, changes) {
  const [saved] = await trx('checklistItems')
    .where({ id: itemId })
    .update(changes)
    .returning(COLUMNS);
  return saved;
}
