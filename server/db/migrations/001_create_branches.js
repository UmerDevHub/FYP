// Branches: the showrooms of the company.
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE branches (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name text NOT NULL UNIQUE,
      city text NOT NULL,
      address text NOT NULL,
      phone text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE branches;
  `);
}
