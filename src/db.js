'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * One store, two drivers.
 *
 * DATABASE_URL set  -> Postgres (durable: survives a deploy or a restart).
 * DATABASE_URL unset -> a SQLite file (local dev and tests).
 *
 * Both drivers answer the same async calls: db.prepare(sql).get/all/run.
 * Queries are written with "?" placeholders; the Postgres driver numbers them.
 */

const SQLITE_DDL = `
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT);
  CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, created_at TEXT, last_seen TEXT);
  CREATE TABLE IF NOT EXISTS runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    case_id TEXT NOT NULL,
    state TEXT NOT NULL,
    status TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS runs_by_player ON runs(player_id, status);
`;

const PG_DDL = `
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT);
  CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, created_at TEXT, last_seen TEXT);
  CREATE TABLE IF NOT EXISTS runs (
    id BIGSERIAL PRIMARY KEY,
    player_id TEXT NOT NULL,
    case_id TEXT NOT NULL,
    state TEXT NOT NULL,
    status TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS runs_by_player ON runs(player_id, status);
`;

/** "? ... ?" -> "$1 ... $2", leaving quoted text alone. */
function numbered(sql) {
  let index = 0;
  let out = '';
  let quote = null;
  for (const ch of sql) {
    if (quote) {
      out += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === '?') {
      index += 1;
      out += '$' + index;
      continue;
    }
    out += ch;
  }
  return out;
}

function sqliteStore() {
  const Database = require('better-sqlite3');
  const dir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  fs.mkdirSync(dir, { recursive: true });
  const file = new Database(path.join(dir, 'han.db'));
  file.pragma('journal_mode = WAL');
  file.exec(SQLITE_DDL);
  return {
    driver: 'sqlite',
    prepare(sql) {
      const stmt = file.prepare(sql);
      return {
        get: async (...params) => stmt.get(...params),
        all: async (...params) => stmt.all(...params),
        run: async (...params) => {
          const info = stmt.run(...params);
          return { changes: info.changes, lastInsertRowid: Number(info.lastInsertRowid) };
        },
      };
    },
  };
}

function pgStore(url) {
  const { Pool } = require('pg');
  const local = /localhost|127\.0\.0\.1/.test(url) || /sslmode=disable/.test(url);
  const pool = new Pool({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } });
  pool.on('error', (err) => console.error('postgres pool error:', err.message));
  return {
    driver: 'postgres',
    prepare(sql) {
      const text = numbered(sql);
      return {
        get: async (...params) => {
          const out = await pool.query(text, params);
          return out.rows[0] || undefined;
        },
        all: async (...params) => {
          const out = await pool.query(text, params);
          return out.rows;
        },
        run: async (...params) => {
          const out = await pool.query(text, params);
          return { changes: out.rowCount || 0, lastInsertRowid: out.rows[0] ? Number(out.rows[0].id) : undefined };
        },
      };
    },
    query: (sql, params) => pool.query(sql, params),
    close: () => pool.end(),
  };
}

/** Opens the store and makes sure the tables are there. */
async function open() {
  const url = process.env.DATABASE_URL;
  if (!url) return sqliteStore();
  const store = pgStore(url);
  await store.query(PG_DDL);
  return store;
}

module.exports = { open, numbered };
