// Activity logs: who did what and when. The admin reads this list.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE activity_logs (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      -- Empty when the system itself did the action.
      user_id bigint REFERENCES users (id),
      action text NOT NULL,
      entity_type text NOT NULL,
      entity_id bigint,
      old_value jsonb,
      new_value jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    -- The admin reads the log newest first.
    CREATE INDEX activity_logs_created ON activity_logs (created_at DESC);
    -- The timeline of one record reads by type and id.
    CREATE INDEX activity_logs_record ON activity_logs (entity_type, entity_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE activity_logs;
  `);
}
