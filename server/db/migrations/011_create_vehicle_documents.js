// Vehicle documents: the papers of a car. One document of each type per car.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE vehicle_documents (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
      doc_type text NOT NULL CHECK (doc_type IN ('registration_book', 'token_tax', 'other')),
      file_path text NOT NULL,
      is_verified boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT vehicle_documents_one_per_type UNIQUE (vehicle_id, doc_type)
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE vehicle_documents;
  `);
}
