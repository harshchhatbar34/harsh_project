/**
 * @param { import("knex").Knex } knex
 */
export async function up(knex) {
  await knex.schema.table('users', (table) => {
    table.integer('token_version').notNullable().defaultTo(0);
    table.string('current_challenge').nullable();
  });

  await knex.schema.createTable('refresh_tokens', (table) => {
    table.increments('id').primary();

    table
      .integer('user_id')
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')
      .index();

    table.text('token_hash').notNullable().unique();

    table.string('device_info').nullable();
    table.string('ip_address').nullable();

    table.timestamp('expires_at').notNullable().index();
    table.boolean('is_revoked').defaultTo(false);

    table.timestamps(true, true);
  });
}

/**
 * @param { import("knex").Knex } knex
 */
export async function down(knex) {
  await knex.schema.dropTableIfExists('refresh_tokens');

  await knex.schema.table('users', (table) => {
    table.dropColumn('token_version');
    table.dropColumn('current_challenge');
  });
}
