// S5: how AK Motors got each approved car (FR-AC-04).
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE acquisitions (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      -- One acquisition per car: two approvals at the same moment cannot both save one.
      vehicle_id bigint NOT NULL UNIQUE REFERENCES vehicles (id),
      type text NOT NULL CHECK (type IN ('purchase', 'consignment')),
      purchase_price numeric(12, 2),
      commission_percent numeric(5, 2),
      approved_by bigint NOT NULL REFERENCES users (id),
      created_at timestamptz NOT NULL DEFAULT now(),
      -- A purchase has a purchase price; a consignment has a commission percentage.
      CONSTRAINT acquisitions_terms_match_type CHECK (
        (type = 'purchase' AND purchase_price > 0 AND commission_percent IS NULL)
        OR (type = 'consignment' AND commission_percent > 0 AND commission_percent <= 100
            AND purchase_price IS NULL)
      )
    );
  `);
}

export async function down(knex) {
  await knex.raw('DROP TABLE acquisitions;');
}
