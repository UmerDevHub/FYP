// S8: the stock list filters by branch and status.
export async function up(knex) {
  await knex.raw(`
    CREATE INDEX vehicles_branch_status ON vehicles (branch_id, status) WHERE NOT is_deleted;
  `);
}

export async function down(knex) {
  await knex.raw('DROP INDEX vehicles_branch_status;');
}
