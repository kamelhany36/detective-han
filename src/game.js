'use strict';

const engine = require('./engine');
const { nowIso } = require('./time');

/** The player's open run on one stage. */
function activeRun(db, playerId, caseId) {
  const row = db.prepare('SELECT * FROM runs WHERE player_id = ? AND case_id = ? AND status = ? ORDER BY id DESC LIMIT 1')
    .get(playerId, caseId, 'active');
  if (!row) return null;
  return { ...row, state: JSON.parse(row.state) };
}

/** The last run on a case, finished or not: the ending screen reads from it. */
function lastRun(db, playerId, caseId) {
  const row = db.prepare('SELECT * FROM runs WHERE player_id = ? AND case_id = ? ORDER BY id DESC LIMIT 1').get(playerId, caseId);
  if (!row) return null;
  return { ...row, state: JSON.parse(row.state) };
}

function solvedIds(db, playerId) {
  const rows = db.prepare('SELECT case_id, state FROM runs WHERE player_id = ? AND status = ?').all(playerId, 'finished');
  const out = [];
  rows.forEach((row) => {
    try {
      if (JSON.parse(row.state).result === 'right' && !out.includes(row.case_id)) out.push(row.case_id);
    } catch (err) {
      /* a broken row never unlocks a stage */
    }
  });
  return out;
}

function startRun(db, playerId, caseId, stages, rules) {
  const existing = activeRun(db, playerId, caseId);
  if (existing) return existing;
  const state = engine.freshState(caseId, stages, rules);
  const at = nowIso();
  const info = db.prepare('INSERT INTO runs (player_id, case_id, state, status, score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(playerId, caseId, JSON.stringify(state), 'active', 0, at, at);
  return { id: info.lastInsertRowid, player_id: playerId, case_id: caseId, state, status: 'active', score: 0 };
}

function save(db, run, state, status) {
  db.prepare('UPDATE runs SET state = ?, score = ?, status = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(state), state.score || 0, status || run.status, nowIso(), run.id);
}

function restart(db, playerId, caseId, stages, rules) {
  db.prepare('UPDATE runs SET status = ?, updated_at = ? WHERE player_id = ? AND case_id = ? AND status = ?')
    .run('abandoned', nowIso(), playerId, caseId, 'active');
  return startRun(db, playerId, caseId, stages, rules);
}

module.exports = { activeRun, lastRun, solvedIds, startRun, save, restart };
