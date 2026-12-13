// Price changes: every selling price of a car. The first one has no old price.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE price_changes (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id),
      old_price numeric(12, 2),
      new_price numeric(12, 2) NOT NULL CHECK (new_price > 0),
      reason text NOT NULL,
      changed_by bigint NOT NULL REFERENCES users (id),
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE INDEX price_changes_vehicle ON price_changes (vehicle_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE price_changes;
  `);
}
