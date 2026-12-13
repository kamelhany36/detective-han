'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');

const dbmod = require('./db');
const engine = require('./engine');
const config = require('./config');
const game = require('./game');
const settings = require('./settings');
const player = require('./player');

const MESSAGES = {
  clue: 'دليل جديد في ملف القضية.',
  out_of_actions: 'خلصت الحركات المتاحة في القضية. تقدر تتهم أو تبدأ من جديد.',
  time_up: 'الوقت خلص. تقدر تتهم أو تبدأ من جديد.',
  no_object: 'مفيش حاجة بالاسم ده هنا.',
  tool_used: 'الأداة دي استهلكت في القضية.',
  not_ready: 'لسه محتاج أدلة أكتر قبل الاتهام.',
  no_suspect: 'المشتبه فيه مش موجود.',
  tool: 'الأداة كشفت حاجة.',
  solved: 'القضية اتحلت.',
  wrong: 'الاتهام غلط.',
  saved: 'اتحفظ.',
  reset: 'رجع للقضايا الأصلية.',
  added: 'اتضافت مرحلة جديدة.',
  removed: 'اتشالت المرحلة.',
};

function hash(code, salt) {
  return crypto.createHash('sha256').update(salt + ':' + code).digest('hex');
}

function createApp() {
  const db = dbmod.open();
  const app = express();
  app.disable('x-powered-by');
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '..', 'views'));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));
  app.use(player.middleware(db));

  // A form post has to come from this site.
  app.use((req, res, next) => {
    if (req.method !== 'POST') return next();
    const source = req.headers.origin || req.headers.referer || '';
    try {
      if (new URL(source).host !== req.headers.host) return res.status(403).send('bad origin');
    } catch (err) {
      return res.status(403).send('bad origin');
    }
    return next();
  });

  app.locals.title = 'المحقق هان';
  app.locals.english = 'Detective Han';

  function context(req) {
    const cfg = config.load(db);
    const solved = game.solvedIds(db, req.playerId);
    return { cfg, solved, stages: engine.stagesFor(solved, cfg.stages, cfg.rules) };
  }

  function message(req) {
    const key = String(req.query.msg || '');
    return MESSAGES[key] ? { text: MESSAGES[key], bad: ['out_of_actions', 'time_up', 'not_ready', 'no_suspect', 'no_object', 'tool_used', 'wrong'].includes(key) } : null;
  }

  function casePage(req, res, caseId, extra) {
    const { cfg, solved, stages } = context(req);
    const stage = stages.find((entry) => entry.id === caseId);
    if (!stage) return res.redirect('/');
    if (!stage.unlocked) return res.redirect('/?msg=locked');
    const item = engine.caseById(caseId, cfg.stages);
    let run = game.activeRun(db, req.playerId, caseId);
    if (!run) {
      // A finished case keeps its ending on screen; only an unfinished one starts over.
      const last = game.lastRun(db, req.playerId, caseId);
      if (last && last.state && last.state.result) run = last;
      else run = game.startRun(db, req.playerId, caseId, cfg.stages, cfg.rules);
    }
    const state = run.state;
    const room = engine.roomOf(state, cfg.stages);
    const numbers = engine.ruleSet(item, cfg.rules);
    const tools = engine.toolsFor(item).map((tool) => ({
      ...tool,
      left: engine.toolUsesLeft(state, item, tool, cfg.rules),
    }));
    const used = engine.actionsLeft(state, cfg.stages, cfg.rules);
    return res.render('case', {
      stage,
      item,
      state,
      room,
      rooms: item.rooms,
      clues: state.found.map((id) => engine.clueById(id, item.id, cfg.stages)).filter(Boolean),
      ready: engine.canAccuse(state, cfg.stages, cfg.rules),
      need: numbers.needToAccuse,
      totalClues: engine.totalClues(item),
      actions: used,
      tools,
      timerMinutes: numbers.timerMinutes,
      message: message(req),
      ...extra,
    });
  }

  app.get('/', (req, res) => {
    const { cfg, stages } = context(req);
    res.render('home', {
      stages,
      hero: (cfg.stages[0] && (cfg.stages[0].poster || cfg.stages[0].hero)) || '/img/hero.png',
      custom: cfg.custom,
      message: message(req),
    });
  });

  app.get('/case/:caseId', (req, res) => casePage(req, res, String(req.params.caseId)));

  function withRun(req, res, next) {
    try {
      const { cfg } = context(req);
      const caseId = String(req.params.caseId || req.body.case || '');
      const item = engine.caseById(caseId, cfg.stages);
      const run = game.activeRun(db, req.playerId, item.id);
      if (!run) return res.redirect('/case/' + item.id);
      req.hand = { cfg, item, run };
      return next();
    } catch (err) {
      return next(err);
    }
  }

  app.post('/case/:caseId/move', withRun, (req, res, next) => {
    try {
      const { cfg, item, run } = req.hand;
      const result = engine.move(run.state, String(req.body.room || ''), cfg.stages, cfg.rules);
      if (!result.ok) return res.redirect('/case/' + item.id + '?msg=' + result.reason);
      game.save(db, run, result.state);
      return res.redirect('/case/' + item.id + '#room');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/case/:caseId/examine', withRun, (req, res, next) => {
    try {
      const { cfg, item, run } = req.hand;
      const result = engine.examine(run.state, String(req.body.object || ''), cfg.stages, cfg.rules);
      if (!result.ok) return res.redirect('/case/' + item.id + '?msg=' + result.reason + '#room');
      game.save(db, run, result.state);
      return res.redirect('/case/' + item.id + '?msg=' + (result.clue ? 'clue' : 'seen') + '#room');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/case/:caseId/talk', withRun, (req, res, next) => {
    try {
      const { cfg, item, run } = req.hand;
      const result = engine.talk(run.state, String(req.body.person || ''), String(req.body.choice || ''), cfg.stages, cfg.rules);
      if (!result.ok) return res.redirect('/case/' + item.id + '?msg=' + result.reason + '#people');
      game.save(db, run, result.state);
      return res.redirect('/case/' + item.id + '?msg=' + (result.clue ? 'clue' : 'seen') + '#people');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/case/:caseId/tool', withRun, (req, res, next) => {
    try {
      const { cfg, item, run } = req.hand;
      const result = engine.useTool(run.state, String(req.body.tool || ''), String(req.body.object || ''), cfg.stages, cfg.rules);
      if (!result.ok) return res.redirect('/case/' + item.id + '?msg=' + result.reason + '#room');
      game.save(db, run, result.state);
      return res.redirect('/case/' + item.id + '?msg=' + (result.clue ? 'tool' : 'seen') + '#room');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/case/:caseId/accuse', withRun, (req, res, next) => {
    try {
      const { cfg, item, run } = req.hand;
      const result = engine.accuse(run.state, String(req.body.suspect || ''), cfg.stages, cfg.rules);
      if (!result.ok) return res.redirect('/case/' + item.id + '?msg=' + result.reason + '#accuse');
      game.save(db, run, result.state, 'finished');
      return res.redirect('/case/' + item.id + '?msg=' + (result.state.result === 'right' ? 'solved' : 'wrong') + '#ending');
    } catch (err) {
      return next(err);
    }
  });

  app.post('/case/:caseId/restart', (req, res, next) => {
    try {
      const { cfg } = context(req);
      const item = engine.caseById(String(req.params.caseId || ''), cfg.stages);
      game.restart(db, req.playerId, item.id, cfg.stages, cfg.rules);
      return res.redirect('/case/' + item.id);
    } catch (err) {
      return next(err);
    }
  });

  // ---- the owner screen: rules, stages, villains, clues, tools, timers, rewards ----

  function ownerHash(code) {
    return hash(String(code || ''), player.pack(db, 'owner-salt'));
  }

  function editorData(cfg) {
    return cfg.stages.map((stage) => ({
      ...stage,
      roomsJson: JSON.stringify(stage.rooms, null, 2),
      suspectsText: (stage.suspects || []).map((suspect) => suspect.id + ' | ' + suspect.name).join('\n'),
      toolsText: (stage.tools || []).map((tool) => [tool.name, tool.note, tool.uses].join(' | ')).join('\n'),
    }));
  }

  app.get('/owner', (req, res) => {
    const stored = settings.get(db, 'owner_code', null);
    if (!stored) return res.render('owner-setup', { message: null });
    if (!req.owner) return res.render('owner-lock', { message: null });
    const cfg = config.load(db);
    return res.render('owner', { rules: cfg.rules, stages: editorData(cfg), custom: cfg.custom, errors: [], message: message(req) });
  });

  app.post('/owner/setup', (req, res) => {
    if (settings.get(db, 'owner_code', null)) return res.redirect('/owner');
    const code = String(req.body.code || '');
    if (code.length < 6) return res.render('owner-setup', { message: 'الكود لازم ٦ حروف أو أرقام على الأقل.' });
    settings.set(db, 'owner_code', ownerHash(code));
    player.setOwnerCookie(db, req, res);
    return res.redirect('/owner');
  });

  app.post('/owner/login', (req, res) => {
    const stored = settings.get(db, 'owner_code', null);
    if (!stored) return res.redirect('/owner');
    if (ownerHash(req.body.code) !== stored) return res.render('owner-lock', { message: 'الكود غلط.' });
    player.setOwnerCookie(db, req, res);
    return res.redirect('/owner');
  });

  app.post('/owner/logout', (req, res) => {
    player.clearOwnerCookie(res);
    return res.redirect('/owner');
  });

  app.post('/owner/save', (req, res) => {
    if (!req.owner) return res.redirect('/owner');
    const built = config.fromForm(req.body);
    const errors = built.errors.concat(config.validate(built.stages, built.rules));
    if (errors.length) {
      return res.render('owner', {
        rules: built.rules,
        stages: editorData({ stages: built.stages.map((stage, index) => config.normalizeStage(stage, index, built.rules)) }),
        custom: true,
        errors,
        message: null,
      });
    }
    config.save(db, { rules: built.rules, stages: built.stages.map((stage, index) => config.normalizeStage(stage, index, built.rules)) });
    return res.redirect('/owner?msg=saved');
  });

  app.post('/owner/reset', (req, res) => {
    if (!req.owner) return res.redirect('/owner');
    config.reset(db);
    return res.redirect('/owner?msg=reset');
  });

  app.post('/owner/add-stage', (req, res) => {
    if (!req.owner) return res.redirect('/owner');
    const cfg = config.load(db);
    const blank = {
      id: 'stage-' + (cfg.stages.length + 1),
      title: 'قضية جديدة',
      subtitle: '',
      villain: '',
      victim: '',
      opening: '',
      explanation: '',
      wrong: '',
      rewardPoints: 50,
      rewardGold: 0,
      needToAccuse: cfg.rules.accuseMinClues,
      suspects: [{ id: 'suspect-1', name: 'مشتبه فيه أول' }, { id: 'suspect-2', name: 'مشتبه فيه تاني' }],
      culprit: 'suspect-1',
      tools: [],
      rooms: [
        { id: 'room-1', name: 'أوضة أولى', line: '', exits: [], objects: [{ id: 'thing-1', name: 'حاجة', text: '...' }], people: [] },
      ],
    };
    const stages = cfg.stages.concat([config.normalizeStage(blank, cfg.stages.length, cfg.rules)]);
    config.save(db, { rules: cfg.rules, stages });
    return res.redirect('/owner?msg=added');
  });

  app.post('/owner/remove-stage/:index', (req, res) => {
    if (!req.owner) return res.redirect('/owner');
    const cfg = config.load(db);
    const index = Number.parseInt(req.params.index, 10);
    if (Number.isFinite(index) && cfg.stages.length > 1) {
      config.save(db, { rules: cfg.rules, stages: cfg.stages.filter((stage, at) => at !== index) });
    }
    return res.redirect('/owner?msg=removed');
  });

  app.use((req, res) => {
    res.status(404).render('not-found');
  });

  app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    return res.status(500).render('error', { error: err });
  });

  return app;
}

module.exports = { createApp };
