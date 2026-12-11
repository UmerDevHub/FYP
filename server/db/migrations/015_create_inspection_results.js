// Inspection results: one answer for each checklist item of an inspection.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE inspection_results (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      inspection_id bigint NOT NULL REFERENCES inspections (id) ON DELETE CASCADE,
      checklist_item_id bigint NOT NULL REFERENCES checklist_items (id),
      result text NOT NULL CHECK (result IN ('good', 'fair', 'poor', 'not_applicable')),
      remarks text,
      CONSTRAINT inspection_results_one_per_item UNIQUE (inspection_id, checklist_item_id)
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE inspection_results;
  `);
}
