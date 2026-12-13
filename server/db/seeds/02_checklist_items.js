import { makeChecklistRows } from '../inspectionChecklist.js';

// The 175 checks of an inspection, in 10 sections. AK Motors may change them later.
export async function seed(knex) {
  // Start from an empty list, so the seed can run twice in a row.
  await knex.raw('TRUNCATE checklist_items RESTART IDENTITY CASCADE');
  await knex('checklist_items').insert(makeChecklistRows());
}
