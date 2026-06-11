import fs from 'fs/promises';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbConfig, serverConfig } from './config.js';
import { closePool, getPool } from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.join(__dirname, '../../sql/schema.sql');

const TABLES = ['users', 'cars', 'car_images', 'applications'];

export async function checkDatabaseStatus() {
  const result = {
    server: { ok: false, error: null },
    database: { exists: false, name: dbConfig.database },
    tables: {},
    counts: {},
  };

  let conn;
  try {
    conn = await mysql.createConnection(serverConfig());
    await conn.ping();
    result.server.ok = true;
  } catch (err) {
    result.server.error = err.message;
    return result;
  }

  try {
    const [dbs] = await conn.query('SHOW DATABASES LIKE ?', [dbConfig.database]);
    result.database.exists = dbs.length > 0;

    if (!result.database.exists) {
      return result;
    }

    await conn.changeUser({ database: dbConfig.database });

    for (const table of TABLES) {
      const [rows] = await conn.query('SHOW TABLES LIKE ?', [table]);
      const exists = rows.length > 0;
      result.tables[table] = exists;
      if (exists) {
        const [countRows] = await conn.query(`SELECT COUNT(*) AS cnt FROM \`${table}\``);
        result.counts[table] = countRows[0].cnt;
      } else {
        result.counts[table] = null;
      }
    }
  } finally {
    await conn.end();
  }

  return result;
}

export async function createDatabase() {
  const conn = await mysql.createConnection(serverConfig());
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } finally {
    await conn.end();
  }
}

export async function initSchema() {
  const sql = await fs.readFile(SCHEMA_PATH, 'utf-8');
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const pool = getPool();
  for (const statement of statements) {
    await pool.query(statement);
  }
}

export async function dropDatabase() {
  await closePool();
  const conn = await mysql.createConnection(serverConfig());
  try {
    await conn.query(`DROP DATABASE IF EXISTS \`${dbConfig.database}\``);
  } finally {
    await conn.end();
  }
}

export function formatStatusReport(status) {
  const lines = [];
  lines.push(`Сервер MySQL (${dbConfig.host}:${dbConfig.port}): ${status.server.ok ? 'OK' : 'ПОМИЛКА'}`);
  if (!status.server.ok) {
    lines.push(`  → ${status.server.error}`);
    return lines.join('\n');
  }

  lines.push(`База даних "${status.database.name}": ${status.database.exists ? 'існує' : 'не знайдена'}`);
  if (!status.database.exists) {
    return lines.join('\n');
  }

  lines.push('Таблиці:');
  for (const table of TABLES) {
    const exists = status.tables[table];
    const count = status.counts[table];
    if (exists) {
      lines.push(`  • ${table}: ${count} запис(ів)`);
    } else {
      lines.push(`  • ${table}: відсутня`);
    }
  }

  const allTables = TABLES.every((t) => status.tables[t]);
  lines.push(allTables ? '\nСхема: повна' : '\nСхема: неповна (потрібна ініціалізація)');
  return lines.join('\n');
}
