import { makeChecklistRows } from '../inspectionChecklist.js';

// The 175-point checklist of the new inspection report. Each check belongs to a group and has its
// own words for good, fair and poor. The old checks are only switched off, never deleted: the
// reports already written with them keep every answer.
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE checklist_items
      ADD COLUMN group_name text,
      ADD COLUMN good_label text,
      ADD COLUMN fair_label text,
      ADD COLUMN poor_label text;
  `);

  const rows = makeChecklistRows();
  await knex('checklist_items').update({ is_active: false }).increment('sort_order', rows.length);
  await knex('checklist_items').insert(rows);
}

// Only the new checks have a group. Their answers go with them.
export async function down(knex) {
  const newItems = knex('checklist_items').select('id').whereNotNull('group_name');
  const newItemCount = makeChecklistRows().length;

  await knex('inspection_results').whereIn('checklist_item_id', newItems).delete();
  await knex('checklist_items').whereNotNull('group_name').delete();
  await knex('checklist_items').update({ is_active: true }).decrement('sort_order', newItemCount);

  await knex.raw(`
    ALTER TABLE checklist_items
      DROP COLUMN group_name,
      DROP COLUMN good_label,
      DROP COLUMN fair_label,
      DROP COLUMN poor_label;
  `);
}
