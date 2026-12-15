import { makeChecklistRows } from '@v360/shared/inspectionChecklist';

// The 175 checks were too many to answer for real, so the inspection now has a shorter list that
// still covers every part of the car. The old checks are only switched off, never deleted: the
// reports already written with them keep every answer.
export async function up(knex) {
  const rows = makeChecklistRows();
  await knex('checklist_items').update({ is_active: false }).increment('sort_order', rows.length);
  await knex('checklist_items').insert(rows);
}

// The new checks come first in the order, so they are the ones with the lowest numbers.
export async function down(knex) {
  const newItemCount = makeChecklistRows().length;
  const newItems = knex('checklist_items').select('id').where('sort_order', '<=', newItemCount);

  await knex('inspection_results').whereIn('checklist_item_id', newItems).delete();
  await knex('checklist_items').where('sort_order', '<=', newItemCount).delete();
  await knex('checklist_items').update({ is_active: true }).whereNotNull('group_name');
  await knex('checklist_items').decrement('sort_order', newItemCount);
}
