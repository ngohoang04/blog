import { Sequelize } from 'sequelize';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

// Support multiple env var names (Clever Cloud uses MYSQL_ADDON_URI)
const DATABASE_URL = process.env.DATABASE_URL || process.env.MYSQL_ADDON_URI || process.env.CLEARDB_DATABASE_URL;

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

let sequelize;

console.log('--- Database Config ---');
console.log('DATABASE_URL exists:', !!DATABASE_URL);
console.log('DB_HOST:', DB_HOST || '(not set)');
console.log('NODE_ENV:', process.env.NODE_ENV || '(not set)');

if (DATABASE_URL) {
  console.log('Using DATABASE_URL to connect...');
  sequelize = new Sequelize(DATABASE_URL, {
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      connectTimeout: 10000,
    },
    pool: {
      max: 3,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });
} else if (DB_HOST) {
  console.log(`Using individual vars to connect to ${DB_HOST}:${DB_PORT}...`);

  // Detect if connecting to TiDB Cloud (requires SSL)
  const isTiDB = DB_HOST.includes('tidbcloud.com');
  const sslOptions = isTiDB ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {};

  // Auto-create DB if not exists (dev convenience)
  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT || 3306,
      user: DB_USER || 'root',
      password: DB_PASSWORD || '',
      ...sslOptions,
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
    await connection.end();
  } catch (err) {
    console.log('Could not auto-create database:', err.message);
  }

  sequelize = new Sequelize(DB_NAME, DB_USER || 'root', DB_PASSWORD || '', {
    host: DB_HOST,
    port: DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    dialectOptions: isTiDB ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {},
  });
} else {
  console.error('ERROR: No database configuration found!');
  console.error('Set DATABASE_URL or DB_HOST environment variable.');
  process.exit(1);
}

export default sequelize;
