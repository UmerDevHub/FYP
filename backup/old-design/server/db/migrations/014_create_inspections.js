// Inspections: the check of a car by sales staff, reviewed by the branch manager.
export async function up(knex) {
  await knex.raw(`
    CREATE TYPE inspection_status AS ENUM ('draft', 'submitted', 'approved', 'returned', 'rejected');

    CREATE TABLE inspections (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      -- Either a shop car (vehicle_id) or the own car of a customer (appointment_id), never both.
      vehicle_id bigint REFERENCES vehicles (id),
      appointment_id bigint UNIQUE REFERENCES appointments (id),
      inspector_id bigint NOT NULL REFERENCES users (id),
      mileage_km integer CHECK (mileage_km >= 0),
      documents_verified boolean NOT NULL DEFAULT false,
      document_notes text,
      damage_notes text,
      status inspection_status NOT NULL DEFAULT 'draft',
      submitted_at timestamptz,
      reviewed_by bigint REFERENCES users (id),
      reviewed_at timestamptz,
      review_remarks text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      -- A returned or rejected inspection always has remarks.
      CONSTRAINT inspections_decision_has_remarks CHECK (
        status NOT IN ('returned', 'rejected') OR review_remarks IS NOT NULL
      ),
      CONSTRAINT inspections_stock_or_own_car CHECK (
        (vehicle_id IS NOT NULL) <> (appointment_id IS NOT NULL)
      )
    );

    -- Only one open inspection per car.
    CREATE UNIQUE INDEX inspections_one_open_per_vehicle ON inspections (vehicle_id)
      WHERE status IN ('draft', 'submitted', 'returned');
    -- The inspection queue of a branch filters by status.
    CREATE INDEX inspections_status ON inspections (status);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE inspections;
    DROP TYPE inspection_status;
  `);
}
