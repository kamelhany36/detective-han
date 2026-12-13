'use strict';

const { nowIso } = require('./time');

/** Key/value settings, JSON values, read fresh every time. */
function get(db, key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value);
  } catch (err) {
    return row.value;
  }
}

function set(db, key, value) {
  const at = nowIso();
  const text = JSON.stringify(value);
  const row = db.prepare('SELECT key FROM settings WHERE key = ?').get(key);
  if (row) db.prepare('UPDATE settings SET value = ?, updated_at = ? WHERE key = ?').run(text, at, key);
  else db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(key, text, at);
}

module.exports = { get, set };
