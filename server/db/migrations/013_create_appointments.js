// Appointments: test drives of a shop car and inspections of the own car of a customer.
export async function up(knex) {
  await knex.raw(`
    CREATE TYPE appointment_type AS ENUM ('test_drive', 'inspection');
    CREATE TYPE appointment_status AS ENUM ('requested', 'confirmed', 'cancelled', 'completed');

    CREATE TABLE appointments (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      type appointment_type NOT NULL,
      status appointment_status NOT NULL DEFAULT 'requested',
      branch_id bigint NOT NULL REFERENCES branches (id),
      -- A customer with an account, or the name and phone of someone who asked by phone.
      customer_id bigint REFERENCES users (id),
      contact_name text,
      contact_phone text,
      -- A test drive is for a car of the shop.
      vehicle_id bigint REFERENCES vehicles (id),
      -- An inspection is for a car of the customer, which is not in the stock.
      car_make text,
      car_model text,
      car_year integer,
      car_registration_no text,
      slot_start timestamptz NOT NULL,
      slot_end timestamptz NOT NULL,
      cancel_reason text,
      created_by bigint NOT NULL REFERENCES users (id),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT appointments_has_contact CHECK (
        customer_id IS NOT NULL OR (contact_name IS NOT NULL AND contact_phone IS NOT NULL)
      ),
      CONSTRAINT appointments_test_drive_has_vehicle CHECK (
        type <> 'test_drive' OR vehicle_id IS NOT NULL
      ),
      CONSTRAINT appointments_inspection_has_car CHECK (
        type <> 'inspection' OR (
          car_make IS NOT NULL AND car_model IS NOT NULL
          AND car_year IS NOT NULL AND car_registration_no IS NOT NULL
        )
      )
    );

    -- Two requests for the same slot cannot both be saved.
    CREATE UNIQUE INDEX appointments_test_drive_slot ON appointments (vehicle_id, slot_start)
      WHERE type = 'test_drive' AND status IN ('requested', 'confirmed');
    CREATE UNIQUE INDEX appointments_inspection_slot ON appointments (branch_id, slot_start)
      WHERE type = 'inspection' AND status IN ('requested', 'confirmed');
    -- The list of a branch and the list of a customer.
    CREATE INDEX appointments_branch_status ON appointments (branch_id, status);
    CREATE INDEX appointments_customer ON appointments (customer_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE appointments;
    DROP TYPE appointment_status;
    DROP TYPE appointment_type;
  `);
}
