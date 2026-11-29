// S7: the public list reads the cars that are for sale, newest first.
export async function up(knex) {
  await knex.raw(`
    CREATE INDEX vehicles_public_list ON vehicles (status, listed_at DESC) WHERE NOT is_deleted;
  `);
}

export async function down(knex) {
  await knex.raw('DROP INDEX vehicles_public_list;');
}
