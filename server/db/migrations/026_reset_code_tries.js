// A password reset is now a 6 digit code. A 6 digit code can be guessed, so the wrong tries of each
// code are counted and the code stops working after a few.
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE password_resets ADD COLUMN attempts integer NOT NULL DEFAULT 0;
  `);
}

export async function down(knex) {
  await knex.raw(`
    ALTER TABLE password_resets DROP COLUMN attempts;
  `);
}
