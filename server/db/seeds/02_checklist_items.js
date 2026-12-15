import { makeChecklistRows } from '@v360/shared/inspectionChecklist';

// The checks of an inspection (packages/shared/src/inspectionChecklist.js). AK Motors may change them later.
export async function seed(knex) {
  // Start from an empty list, so the seed can run twice in a row.
  await knex.raw('TRUNCATE checklist_items RESTART IDENTITY CASCADE');
  await knex('checklist_items').insert(makeChecklistRows());
}
