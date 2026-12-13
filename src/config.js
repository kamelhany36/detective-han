'use strict';

const fs = require('node:fs');
const path = require('node:path');
const engine = require('./engine');
const settings = require('./settings');

const KEY = 'game';

/** The rules and the stages, both editable from the owner screen. */
const RULE_FIELDS = ['cluePoints', 'actionsPerScene', 'accuseMinClues', 'unlockRule', 'timerMinutes', 'toolUses'];

function toInt(value, fallback, min, max) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number.parseInt(String(value), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeRules(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    cluePoints: toInt(input.cluePoints, engine.DEFAULT_RULES.cluePoints, 0, 1000),
    actionsPerScene: toInt(input.actionsPerScene, engine.DEFAULT_RULES.actionsPerScene, 0, 500),
    accuseMinClues: toInt(input.accuseMinClues, engine.DEFAULT_RULES.accuseMinClues, 1, 100),
    unlockRule: input.unlockRule === 'open' ? 'open' : 'previous',
    timerMinutes: toInt(input.timerMinutes, engine.DEFAULT_RULES.timerMinutes, 0, 1440),
    toolUses: toInt(input.toolUses, engine.DEFAULT_RULES.toolUses, 0, 20),
  };
}

function normalizeStage(stage, index, rules) {
  const item = stage && typeof stage === 'object' ? stage : {};
  return {
    id: String(item.id || 'stage-' + (index + 1)),
    stage: index + 1,
    title: String(item.title || 'مرحلة ' + (index + 1)),
    subtitle: String(item.subtitle || ''),
    villain: String(item.villain || ''),
    victim: String(item.victim || ''),
    opening: String(item.opening || ''),
    explanation: String(item.explanation || ''),
    wrong: String(item.wrong || ''),
    hero: item.hero ? String(item.hero) : null,
    poster: item.poster ? String(item.poster) : null,
    rewardPoints: toInt(item.rewardPoints, 50, 0, 100000),
    rewardGold: toInt(item.rewardGold, 0, 0, 100000),
    clueScore: toInt(item.clueScore, rules.cluePoints, 0, 1000),
    needToAccuse: toInt(item.needToAccuse, rules.accuseMinClues, 1, 100),
    actionBudget: toInt(item.actionBudget, rules.actionsPerScene, 0, 500),
    timerMinutes: toInt(item.timerMinutes, rules.timerMinutes, 0, 1440),
    toolUses: toInt(item.toolUses, rules.toolUses, 0, 20),
    cast: Array.isArray(item.cast) && item.cast.length ? item.cast : engine.DEFAULT_CAST,
    tools: Array.isArray(item.tools) ? item.tools : [],
    suspects: Array.isArray(item.suspects) ? item.suspects : [],
    culprit: String(item.culprit || ''),
    rooms: Array.isArray(item.rooms) ? item.rooms : [],
  };
}

/** The owner can also keep the story in content/cases.json instead of the editor. */
function contentFile() {
  const file = path.join(__dirname, '..', 'content', 'cases.json');
  if (!fs.existsSync(file)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && Array.isArray(parsed.stages) && parsed.stages.length) return parsed;
    return null;
  } catch (err) {
    console.error('content/cases.json is not valid JSON:', err.message);
    return null;
  }
}

async function load(db) {
  const stored = await settings.get(db, KEY, null);
  const file = contentFile();
  const cfg = stored && typeof stored === 'object' ? stored : (file || {});
  const rules = normalizeRules(cfg.rules);
  const source = Array.isArray(cfg.stages) && cfg.stages.length ? cfg.stages : engine.CASES;
  const stages = source.map((stage, index) => normalizeStage(stage, index, rules));
  return { rules, stages, custom: Boolean(cfg.stages && cfg.stages.length) };
}

async function save(db, config) {
  await settings.set(db, KEY, { rules: config.rules, stages: config.stages });
}

async function reset(db) {
  await settings.set(db, KEY, null);
}

/** One line per item, fields split by "|". */
function lines(text) {
  return String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

function slug(text, fallback) {
  const value = String(text || '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return value || fallback;
}

/** Builds a config from the owner's form fields. Rooms travel as JSON. */
function fromForm(body) {
  const rules = normalizeRules({
    cluePoints: body.r_cluePoints,
    actionsPerScene: body.r_actionsPerScene,
    accuseMinClues: body.r_accuseMinClues,
    unlockRule: body.r_unlockRule,
    timerMinutes: body.r_timerMinutes,
    toolUses: body.r_toolUses,
  });
  const count = toInt(body.stage_count, 0, 0, 40);
  const stages = [];
  const errors = [];
  for (let i = 0; i < count; i += 1) {
    const field = (name) => (body['s' + i + '_' + name] === undefined ? '' : String(body['s' + i + '_' + name]));
    let rooms = [];
    const roomsText = field('rooms').trim();
    if (roomsText) {
      try {
        rooms = JSON.parse(roomsText);
        if (!Array.isArray(rooms)) throw new Error('لازم تكون لستة أوض');
      } catch (err) {
        errors.push('المرحلة ' + (i + 1) + ': الأوض مش JSON صحيح (' + err.message + ')');
        rooms = [];
      }
    }
    const suspects = lines(field('suspects')).map((line, index) => {
      const parts = line.split('|').map((part) => part.trim());
      const id = parts.length > 1 ? slug(parts[0], 'suspect-' + (index + 1)) : 'suspect-' + (index + 1);
      const name = parts.length > 1 ? parts.slice(1).join(' | ') : parts[0];
      return { id, name };
    });
    const tools = lines(field('tools')).map((line, index) => {
      const parts = line.split('|').map((part) => part.trim());
      return {
        id: slug(parts[0], 'tool-' + (index + 1)),
        name: parts[0],
        note: parts[1] || '',
        uses: toInt(parts[2], rules.toolUses, 1, 20),
      };
    });
    stages.push({
      id: slug(field('id'), 'stage-' + (i + 1)),
      title: field('title').trim(),
      subtitle: field('subtitle').trim(),
      villain: field('villain').trim(),
      victim: field('victim').trim(),
      opening: field('opening').trim(),
      explanation: field('explanation').trim(),
      wrong: field('wrong').trim(),
      hero: field('hero').trim() || null,
      rewardPoints: toInt(field('rewardPoints'), 50, 0, 100000),
      rewardGold: toInt(field('rewardGold'), 0, 0, 100000),
      needToAccuse: toInt(field('needToAccuse'), rules.accuseMinClues, 1, 100),
      actionBudget: toInt(field('actionBudget'), rules.actionsPerScene, 0, 500),
      timerMinutes: toInt(field('timerMinutes'), rules.timerMinutes, 0, 1440),
      cast: engine.DEFAULT_CAST,
      tools,
      suspects,
      culprit: field('culprit').trim(),
      rooms,
    });
  }
  return { rules, stages, errors };
}

/** Everything the game needs from a stage before it can be played. */
function validate(stages, rules) {
  const errors = [];
  if (!Array.isArray(stages) || !stages.length) errors.push('محتاج مرحلة واحدة على الأقل.');
  const seenStages = new Set();
  (stages || []).forEach((stage, index) => {
    const where = 'المرحلة ' + (index + 1);
    if (!stage.id) errors.push(where + ': مفيش معرف (id).');
    if (seenStages.has(stage.id)) errors.push(where + ': المعرف مستخدم في مرحلة تانية.');
    seenStages.add(stage.id);
    if (!stage.title) errors.push(where + ': مفيش عنوان.');
    if (!Array.isArray(stage.rooms) || !stage.rooms.length) errors.push(where + ': مفيش أوض.');
    const roomIds = new Set();
    (stage.rooms || []).forEach((room, rIndex) => {
      const at = where + ' / الأوضة ' + (rIndex + 1);
      if (!room || !room.id) errors.push(at + ': مفيش معرف للأوضة.');
      if (room && room.id) {
        if (roomIds.has(room.id)) errors.push(at + ': معرف الأوضة مكرر.');
        roomIds.add(room.id);
      }
      if (!room || !room.name) errors.push(at + ': مفيش اسم للأوضة.');
      if (!room || !Array.isArray(room.objects)) errors.push(at + ': مفيش لستة حاجات تتفّحص.');
    });
    (stage.rooms || []).forEach((room, rIndex) => {
      const at = where + ' / الأوضة ' + (rIndex + 1);
      (room.exits || []).forEach((exit) => {
        if (!roomIds.has(exit)) errors.push(at + ': المخرج «' + exit + '» مش أوضة موجودة.');
      });
      if (!Array.isArray(room.exits) || !room.exits.length) errors.push(at + ': مفيش مخرج منها.');
      const objectIds = new Set();
      (room.objects || []).forEach((object, oIndex) => {
        if (!object || !object.id) errors.push(at + ': الحاجة ' + (oIndex + 1) + ' مالهاش معرف.');
        if (object && object.id && objectIds.has(object.id)) errors.push(at + ': الحاجة «' + object.id + '» مكررة.');
        if (object && object.id) objectIds.add(object.id);
        if (!object || !object.name) errors.push(at + ': الحاجة ' + (oIndex + 1) + ' مالهاش اسم.');
        if (object && object.clue && (!object.clue.id || !object.clue.title || !object.clue.text)) {
          errors.push(at + ': الدليل في «' + (object.name || object.id) + '» ناقص (id أو عنوان أو نص).');
        }
      });
      (room.people || []).forEach((person) => {
        if (!person || !person.id) errors.push(at + ': شخصية مالهاش معرف.');
        (person && person.choices ? person.choices : []).forEach((choice) => {
          if (!choice.id || !choice.ask || !choice.reply) errors.push(at + ': سؤال ناقص في «' + ((person && person.name) || '') + '».');
        });
      });
    });
    const suspects = stage.suspects || [];
    if (suspects.length < 2) errors.push(where + ': محتاج مشتبه فيهم اتنين على الأقل.');
    if (!stage.culprit) errors.push(where + ': مفيش مجرم محدد.');
    else if (!suspects.some((suspect) => suspect.id === stage.culprit)) {
      errors.push(where + ': المجرم «' + stage.culprit + '» مش من المشتبه فيهم.');
    }
    const clueCount = (stage.rooms || []).reduce((total, room) => {
      const inObjects = (room.objects || []).filter((object) => object && object.clue).length;
      const inPeople = (room.people || []).reduce((n, person) => n + ((person.choices || []).filter((choice) => choice.clue).length), 0);
      return total + inObjects + inPeople;
    }, 0);
    const need = toInt(stage.needToAccuse, rules.accuseMinClues, 1, 100);
    if (need > clueCount) {
      errors.push(where + ': الاتهام محتاج ' + need + ' دليل والمقصود فيه ' + clueCount + ' بس.');
    }
  });
  return errors;
}

module.exports = { KEY, RULE_FIELDS, normalizeRules, normalizeStage, load, save, reset, fromForm, validate, toInt };
