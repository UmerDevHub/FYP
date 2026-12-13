// Checklist items: the standard questions of every inspection, in categories.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE checklist_items (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      category text NOT NULL,
      name text NOT NULL,
      sort_order integer NOT NULL,
      is_active boolean NOT NULL DEFAULT true
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE checklist_items;
  `);
}
