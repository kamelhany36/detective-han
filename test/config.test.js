'use strict';

const test = require('node:test');
const assert = require('node:assert');

const config = require('../src/config');

const rooms = [
  {
    id: 'room-1',
    name: 'أوضة',
    line: 'سطر',
    exits: ['room-2'],
    objects: [{ id: 'thing-1', name: 'حاجة', clue: { id: 'clue-1', title: 'دليل', text: 'نص' } }],
    people: [],
  },
  { id: 'room-2', name: 'أوضة تانية', line: 'سطر', exits: ['room-1'], objects: [{ id: 'thing-2', name: 'حاجة', text: 'نص' }], people: [] },
];

function body(overrides = {}) {
  return {
    r_cluePoints: '10',
    r_actionsPerScene: '0',
    r_accuseMinClues: '1',
    r_unlockRule: 'previous',
    r_timerMinutes: '0',
    r_toolUses: '1',
    stage_count: '1',
    s0_id: 'case-one',
    s0_title: 'قضية',
    s0_subtitle: '',
    s0_villain: 'المجرم',
    s0_victim: 'الضحية',
    s0_opening: 'الافتتاحية',
    s0_explanation: 'الحل',
    s0_wrong: 'الغلط',
    s0_hero: '',
    s0_rewardPoints: '50',
    s0_rewardGold: '0',
    s0_needToAccuse: '1',
    s0_actionBudget: '0',
    s0_timerMinutes: '0',
    s0_suspects: 'a | الأول\nb | التاني',
    s0_tools: 'عدسة | بتقرا التفاصيل | 1',
    s0_culprit: 'a',
    s0_rooms: JSON.stringify(rooms),
    ...overrides,
  };
}

test('a good form becomes a playable stage', () => {
  const built = config.fromForm(body());
  assert.deepEqual(built.errors, []);
  assert.deepEqual(config.validate(built.stages, built.rules), []);
  assert.equal(built.stages[0].id, 'case-one');
  assert.equal(built.stages[0].suspects.length, 2);
  assert.equal(built.stages[0].suspects[0].id, 'a');
  assert.equal(built.stages[0].tools[0].name, 'عدسة');
  assert.equal(built.stages[0].rooms.length, 2);
});

test('broken rooms JSON is reported, not swallowed', () => {
  const built = config.fromForm(body({ s0_rooms: '[{' }));
  assert.equal(built.errors.length, 1);
  assert.match(built.errors[0], /JSON/);
});

test('an exit to a room that does not exist is refused', () => {
  const built = config.fromForm(body());
  built.stages[0].rooms[0].exits = ['room-9'];
  const errors = config.validate(built.stages, built.rules);
  assert.equal(errors.some((line) => line.includes('room-9')), true);
});

test('a culprit who is not a suspect is refused', () => {
  const built = config.fromForm(body({ s0_culprit: 'zzz' }));
  const errors = config.validate(built.stages, built.rules);
  assert.equal(errors.some((line) => line.includes('zzz')), true);
});

test('asking for more clues than exist is refused', () => {
  const built = config.fromForm(body({ s0_needToAccuse: '9' }));
  const errors = config.validate(built.stages, built.rules);
  assert.equal(errors.some((line) => line.includes('9')), true);
});

test('the default rules survive a bad value', () => {
  const rules = config.normalizeRules({ cluePoints: 'x', actionsPerScene: -5, unlockRule: 'weird', toolUses: '3' });
  assert.equal(rules.cluePoints, 10);
  assert.equal(rules.actionsPerScene, 0);
  assert.equal(rules.unlockRule, 'previous');
  assert.equal(rules.toolUses, 3);
});
