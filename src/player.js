'use strict';

const crypto = require('node:crypto');
const { nowIso } = require('./time');
const settings = require('./settings');

const COOKIE = 'han_player';
const OWNER_COOKIE = 'han_owner';

function secret(db) {
  let value = settings.get(db, 'secret', null);
  if (!value) {
    value = crypto.randomBytes(32).toString('hex');
    settings.set(db, 'secret', value);
  }
  return value;
}

function sign(db, value) {
  return crypto.createHmac('sha256', secret(db)).update(value).digest('base64url');
}

/** "value.signature", verified on the way back in. */
function pack(db, value) {
  return value + '.' + sign(db, value);
}

function unpack(db, raw) {
  if (!raw || typeof raw !== 'string' || !raw.includes('.')) return null;
  const index = raw.lastIndexOf('.');
  const value = raw.slice(0, index);
  const signature = raw.slice(index + 1);
  const expected = sign(db, value);
  if (signature.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return value;
}

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach((part) => {
    const at = part.indexOf('=');
    if (at < 0) return;
    const key = part.slice(0, at).trim();
    if (!key) return;
    out[key] = decodeURIComponent(part.slice(at + 1).trim());
  });
  return out;
}

/** Every visitor gets a durable, signed player id. No accounts, no passwords. */
function middleware(db) {
  return function playerMiddleware(req, res, next) {
    req.cookies = parseCookies(req.headers.cookie);
    let id = unpack(db, req.cookies[COOKIE]);
    if (!id) {
      id = 'p_' + crypto.randomBytes(12).toString('hex');
      res.cookie(COOKIE, pack(db, id), {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 365,
        secure: req.secure,
      });
    }
    req.playerId = id;
    const at = nowIso();
    db.prepare('INSERT INTO players (id, created_at, last_seen) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET last_seen = excluded.last_seen')
      .run(id, at, at);
    req.owner = unpack(db, req.cookies[OWNER_COOKIE]) === 'yes';
    next();
  };
}

function setOwnerCookie(db, req, res) {
  res.cookie(OWNER_COOKIE, pack(db, 'yes'), {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 12,
    secure: req.secure,
  });
}

function clearOwnerCookie(res) {
  res.clearCookie(OWNER_COOKIE);
}

module.exports = { middleware, pack, unpack, setOwnerCookie, clearOwnerCookie, parseCookies, COOKIE };
