import { BODY_TYPES } from '@v360/shared/constants';

// S10: the columns and the table that SRDS v1.3 needs and the first slices left out.
const bodyTypeList = BODY_TYPES.map((bodyType) => `'${bodyType}'`).join(', ');

export async function up(knex) {
  await knex.raw(`
    -- FR-CU-02: filters by variant, body type and engine capacity. Optional: old cars do not have
    -- them, and an electric car has no engine.
    ALTER TABLE vehicles
      ADD COLUMN variant text,
      ADD COLUMN body_type text CHECK (body_type IN (${bodyTypeList})),
      ADD COLUMN engine_cc integer CHECK (engine_cc > 0);

    -- UC-34: a branch has a phone.
    ALTER TABLE branches ADD COLUMN phone text;

    -- FR-BM-04 and FR-IV-06: every price of a car. The first one has no old price.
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

    -- FR-AD-06: the admin reads the log newest first. The timeline of a request reads one record.
    CREATE INDEX activity_logs_created ON activity_logs (created_at DESC);
    CREATE INDEX activity_logs_record ON activity_logs (entity_type, entity_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP INDEX activity_logs_record;
    DROP INDEX activity_logs_created;
    DROP TABLE price_changes;
    ALTER TABLE branches DROP COLUMN phone;
    ALTER TABLE vehicles DROP COLUMN variant, DROP COLUMN body_type, DROP COLUMN engine_cc;
  `);
}
