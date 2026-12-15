// Google login through Clerk was removed, so its column goes too.
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE users DROP COLUMN clerk_user_id;
  `);
}

export async function down(knex) {
  await knex.raw(`
    ALTER TABLE users ADD COLUMN clerk_user_id text;
    ALTER TABLE users ADD CONSTRAINT users_clerk_user_unique UNIQUE (clerk_user_id);
  `);
}
