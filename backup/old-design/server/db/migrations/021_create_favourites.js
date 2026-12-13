// Favourites: the cars a customer has saved.
export async function up(knex) {
  await knex.raw(`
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
  `);
}
