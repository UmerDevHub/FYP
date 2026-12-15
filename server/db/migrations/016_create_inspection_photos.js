// Inspection photos: pictures with a caption. The file is on disk, this row holds its name.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE inspection_photos (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      inspection_id bigint NOT NULL REFERENCES inspections (id) ON DELETE CASCADE,
      file_path text NOT NULL,
      caption text,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE inspection_photos;
  `);
}
