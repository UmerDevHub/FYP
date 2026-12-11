// Vehicle photos: the pictures shown in the car listing. The file is on disk, this row holds its name.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE vehicle_photos (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      vehicle_id bigint NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
      file_path text NOT NULL,
      sort_order integer NOT NULL DEFAULT 0,
      is_cover boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE vehicle_photos;
  `);
}
