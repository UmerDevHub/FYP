// Inspection events: every start, submit and decision of an inspection, with the remarks.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE inspection_events (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      inspection_id bigint NOT NULL REFERENCES inspections (id) ON DELETE CASCADE,
      action text NOT NULL,
      user_id bigint REFERENCES users (id),
      remarks text,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE inspection_events;
  `);
}
