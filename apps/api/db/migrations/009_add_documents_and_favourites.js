import { DOCUMENT_TYPES } from '@v360/shared/constants';

// S11: one document of each type for a car (FR-SS-02), and the saved cars of a customer (FR-CU-07).
const documentTypeList = DOCUMENT_TYPES.map((type) => `'${type}'`).join(', ');

export async function up(knex) {
  await knex.raw(`
    ALTER TABLE vehicle_documents
      ADD CONSTRAINT vehicle_documents_type CHECK (doc_type IN (${documentTypeList})),
      ADD CONSTRAINT vehicle_documents_one_per_type UNIQUE (vehicle_id, doc_type);

    CREATE TABLE favourites (
      user_id bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, vehicle_id)
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE favourites;
    ALTER TABLE vehicle_documents
      DROP CONSTRAINT vehicle_documents_one_per_type,
      DROP CONSTRAINT vehicle_documents_type;
  `);
}
