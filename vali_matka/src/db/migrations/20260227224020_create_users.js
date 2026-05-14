/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  const tableName = 'users';
  const userTableExists = await knex.schema.hasTable(tableName);

  if (!userTableExists) {
    console.log(`creating a table with name ${tableName}`);

    await knex.schema.createTable(tableName, (table) => {
      table.increments('id').primary();
      table.string('name').notNullable();
      table.string('email').notNullable().unique();
      table.string('password').notNullable();

      table
        .enu('role', ['superAdmin', 'admin', 'user'])
        .notNullable()
        .defaultTo('user');

      table
        .enu('status', ['active', 'inactive', 'banned'])
        .notNullable()
        .defaultTo('active');

      table.boolean('isEmailVerified').notNullable().defaultTo(false);
      table.string('contact').notNullable();

      table.decimal('balance').notNullable().defaultTo(0);
      table.decimal('blockedAmount').notNullable().defaultTo(0);

      table.string('referralCode').notNullable().unique();

      table
        .integer('referrerId')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL');

      table.timestamps(true, true);
    });
  }

  const systemOtpTable = 'system_otp';
  const systemOtpTableExists = await knex.schema.hasTable(systemOtpTable);

  if (!systemOtpTableExists) {
    console.log(`creating a table with name ${systemOtpTable}`);

    await knex.schema.createTable(systemOtpTable, (table) => {
      table.increments('id').primary();

      table
        .integer('userId')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE');

      table.string('otp').notNullable();

      table
        .enu('type', ['signUp', 'passwordReset', 'withdrawal'])
        .notNullable();

      table.timestamps(true, true);
    });
  }
};

/**
 * @param {import('knex').Knex} knex
 */
export async function down(knex) {
  await knex.schema.dropTableIfExists('system_otp');
  await knex.schema.dropTableIfExists('users');
};