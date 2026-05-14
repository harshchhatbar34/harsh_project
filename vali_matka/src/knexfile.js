import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.join(__dirname, '../.env'),
});

const config = {
  development: {
    client: 'pg',

    connection: {
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || '5432', 10),
      user: process.env.DB_USER || "odoo",
      password: process.env.DB_PASSWORD || "Admin@123",
      database: process.env.DB_NAME || "valiMatka",
      ssl: false,
      application_name: 'vali_matka_dev'
    },

    pool: {
      min: 2,
      max: 20
    },

    migrations: {
      directory: path.resolve(__dirname, 'db/migrations'),
      tableName: 'knex_migrations',
      extension: 'js'
    },

    seeds: {
      directory: path.resolve(__dirname, 'db/seeds'),
      extension: 'js'
    }
  }
};

export default config;