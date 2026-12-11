// Users: everybody who can log in (customer, sales staff, branch manager, admin).
export async function up(knex) {
  await knex.raw(`
    CREATE TYPE user_role AS ENUM ('customer', 'sales_staff', 'branch_manager', 'admin');

    CREATE TABLE users (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL,
      phone text,
      password_hash text NOT NULL,
      role user_role NOT NULL DEFAULT 'customer',
      branch_id bigint REFERENCES branches (id),
      failed_logins integer NOT NULL DEFAULT 0,
      locked_until timestamptz,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      -- Sales staff and managers must have a branch. Customers and admins have none.
      CONSTRAINT users_branch_matches_role CHECK (
        (role IN ('sales_staff', 'branch_manager')) = (branch_id IS NOT NULL)
      )
    );

    -- One account per email address, whatever the letter case.
    CREATE UNIQUE INDEX users_email_unique ON users (lower(email));
  `);
}

export async function down(knex) {
  await knex.raw(`
    DROP TABLE users;
    DROP TYPE user_role;
  `);
}
