// Vehicles: every car of the showrooms, from arrival to sale.
export async function up(knex) {
  await knex.raw(`
    CREATE TYPE vehicle_status AS ENUM (
      'received', 'under_inspection', 'reconditioning', 'ready_for_sale',
      'booked', 'sold', 'delivered', 'rejected'
    );

    CREATE TABLE vehicles (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      -- Empty for a walk-in car that did not come from a sell request.
      sell_request_id bigint UNIQUE REFERENCES sell_requests (id),
      branch_id bigint NOT NULL REFERENCES branches (id),
      make text NOT NULL,
      model text NOT NULL,
      variant text,
      year integer NOT NULL,
      mileage_km integer NOT NULL CHECK (mileage_km >= 0),
      fuel_type text NOT NULL CHECK (fuel_type IN ('petrol', 'diesel', 'hybrid', 'electric', 'cng')),
      transmission text NOT NULL CHECK (transmission IN ('manual', 'automatic')),
      body_type text CHECK (body_type IN ('hatchback', 'sedan', 'suv', 'van', 'pickup')),
      engine_cc integer CHECK (engine_cc > 0),
      colour text NOT NULL,
      registration_no text NOT NULL,
      chassis_no text NOT NULL,
      description text,
      status vehicle_status NOT NULL DEFAULT 'received',
      selling_price numeric(12, 2),
      -- True for a car that was in the showroom before the system started.
      is_existing_stock boolean NOT NULL DEFAULT false,
      received_at timestamptz NOT NULL DEFAULT now(),
      listed_at timestamptz,
      is_deleted boolean NOT NULL DEFAULT false,
      deleted_at timestamptz,
      deleted_by bigint REFERENCES users (id),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      -- A car that is for sale or sold has a selling price above zero.
      CONSTRAINT vehicles_listed_has_price CHECK (
        status NOT IN ('ready_for_sale', 'booked', 'sold', 'delivered') OR selling_price > 0
      )
    );

    -- No two cars that are not deleted share a registration number or a chassis number.
    CREATE UNIQUE INDEX vehicles_registration_unique ON vehicles (registration_no) WHERE NOT is_deleted;
    CREATE UNIQUE INDEX vehicles_chassis_unique ON vehicles (chassis_no) WHERE NOT is_deleted;
    -- The public car list: cars for sale, newest first.
    CREATE INDEX vehicles_public_list ON vehicles (status, listed_at DESC) WHERE NOT is_deleted;
    -- The stock list filters by branch and status.
    CREATE INDEX vehicles_branch_status ON vehicles (branch_id, status) WHERE NOT is_deleted;
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE vehicles;
    DROP TYPE vehicle_status;
  `);
}
