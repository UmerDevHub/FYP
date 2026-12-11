// Repair costs: what a branch spent on repairs of a car.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE repair_costs (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id),
      description text NOT NULL,
      vendor text NOT NULL,
      amount numeric(12, 2) NOT NULL CHECK (amount > 0),
      incurred_on date NOT NULL,
      recorded_by bigint NOT NULL REFERENCES users (id),
      created_at timestamptz NOT NULL DEFAULT now()
    );

    -- The repairs panel reads all items of one car.
    CREATE INDEX repair_costs_vehicle ON repair_costs (vehicle_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE repair_costs;
  `);
}
