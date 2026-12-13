// Sell requests: a customer asks a branch to buy their car.
export async function up(knex) {
  await knex.raw(`
    CREATE TYPE sell_request_status AS ENUM ('pending', 'accepted', 'rejected', 'completed');

    CREATE TABLE sell_requests (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      customer_id bigint NOT NULL REFERENCES users (id),
      branch_id bigint NOT NULL REFERENCES branches (id),
      make text NOT NULL,
      model text NOT NULL,
      year integer NOT NULL,
      mileage_km integer NOT NULL CHECK (mileage_km >= 0),
      expected_price numeric(12, 2) NOT NULL CHECK (expected_price > 0),
      description text,
      status sell_request_status NOT NULL DEFAULT 'pending',
      decision_reason text,
      decided_by bigint REFERENCES users (id),
      decided_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      -- A rejection always has a reason.
      CONSTRAINT sell_requests_rejection_has_reason CHECK (
        status <> 'rejected' OR decision_reason IS NOT NULL
      )
    );

    -- The staff list of a branch and the own list of a customer.
    CREATE INDEX sell_requests_branch_status ON sell_requests (branch_id, status);
    CREATE INDEX sell_requests_customer ON sell_requests (customer_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE sell_requests;
    DROP TYPE sell_request_status;
  `);
}
