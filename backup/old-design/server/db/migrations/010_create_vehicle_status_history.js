// Vehicle status history: every status change of a car, with who and when.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE vehicle_status_history (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
      from_status vehicle_status,
      to_status vehicle_status NOT NULL,
      changed_by bigint REFERENCES users (id),
      note text,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE vehicle_status_history;
  `);
}
