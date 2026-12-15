// Google login: which Clerk user an account belongs to. Empty for who signs in with a password.
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE users ADD COLUMN clerk_user_id text;
    ALTER TABLE users ADD CONSTRAINT users_clerk_user_unique UNIQUE (clerk_user_id);
  `);
}

export async function down(knex) {
  await knex.raw(`
    ALTER TABLE users DROP COLUMN clerk_user_id;
  `);
}
