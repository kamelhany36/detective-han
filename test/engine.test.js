'use strict';

const test = require('node:test');
const assert = require('node:assert');

const engine = require('../src/engine');

const stages = engine.CASES;
const rules = { ...engine.DEFAULT_RULES };

function stage(id) {
  return engine.caseById(id, stages);
}

function firstRoom(item) {
  return item.rooms[0];
}

function clueObject(room) {
  return room.objects.find((object) => object.clue);
}

test('a new clue adds the stage clue value to the score', () => {
  const item = stage('last-night');
  const state = engine.freshState(item.id, stages, rules);
  const object = clueObject(firstRoom(item));
  const result = engine.examine(state, object.id, stages, rules);
  assert.equal(result.ok, true);
  assert.equal(result.state.score, engine.ruleSet(item, rules).cluePoints);
  assert.equal(result.state.found.length, 1);
});

test('examining the same thing again is free and adds no second clue', () => {
  const item = stage('last-night');
  const object = clueObject(firstRoom(item));
  let state = engine.examine(engine.freshState(item.id, stages, rules), object.id, stages, rules).state;
  const spent = state.actions;
  const again = engine.examine(state, object.id, stages, rules);
  assert.equal(again.ok, true);
  assert.equal(again.state.actions, spent);
  assert.equal(again.state.found.length, 1);
});

test('the action budget stops new actions and keeps the accusation open', () => {
  const item = stage('last-night');
  const tight = { ...rules, actionsPerScene: 1 };
  const state = engine.freshState(item.id, stages, tight);
  const first = firstRoom(item);
  const one = engine.examine(state, first.objects[0].id, stages, tight);
  assert.equal(one.ok, true);
  const two = engine.examine(one.state, first.objects[1].id, stages, tight);
  assert.equal(two.ok, false);
  assert.equal(two.reason, 'out_of_actions');
  const used = engine.actionsLeft(one.state, stages, tight);
  assert.deepEqual(used, { left: 0, budget: 1, spent: 1 });
});

test('a move that is not an exit is refused and costs nothing', () => {
  const item = stage('last-night');
  const state = engine.freshState(item.id, stages, rules);
  const result = engine.move(state, 'nowhere', stages, rules);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'no_exit');
  assert.equal(state.actions, 0);
});

test('a move to a real neighbour spends one action', () => {
  const item = stage('last-night');
  const state = engine.freshState(item.id, stages, rules);
  const next = firstRoom(item).exits[0];
  const result = engine.move(state, next, stages, rules);
  assert.equal(result.ok, true);
  assert.equal(result.state.room, next);
  assert.equal(result.state.actions, 1);
});

test('talking collects a clue once', () => {
  const item = stage('last-night');
  const room = item.rooms.find((entry) => entry.people && entry.people.length);
  const person = room.people[0];
  const choice = person.choices.find((entry) => entry.clue);
  const state = engine.freshState(item.id, stages, rules);
  state.room = room.id;
  const result = engine.talk(state, person.id, choice.id, stages, rules);
  assert.equal(result.ok, true);
  assert.equal(result.state.found.includes(choice.clue.id), true);
});

test('a tool reads without spending an action, then runs out', () => {
  const item = stage('last-night');
  const tool = item.tools[0];
  const state = engine.freshState(item.id, stages, rules);
  const object = clueObject(firstRoom(item));
  const first = engine.useTool(state, tool.id, object.id, stages, rules);
  assert.equal(first.ok, true);
  assert.equal(first.state.actions, 0);
  assert.equal(first.state.score > 0, true);
  const other = firstRoom(item).objects.find((entry) => entry.id !== object.id);
  const second = engine.useTool(first.state, tool.id, other.id, stages, rules);
  assert.equal(second.ok, false);
  assert.equal(second.reason, 'tool_used');
});

test('the accusation waits for enough clues', () => {
  const item = stage('last-night');
  const state = engine.freshState(item.id, stages, rules);
  const early = engine.accuse(state, item.suspects[0].id, stages, rules);
  assert.equal(early.ok, false);
  assert.equal(early.reason, 'not_ready');
});

test('the right culprit pays the reward, the wrong one does not', () => {
  const item = stage('last-night');
  const state = engine.freshState(item.id, stages, rules);
  state.found = item.rooms.flatMap((room) => room.objects.filter((o) => o.clue).map((o) => o.clue.id));
  while (state.found.length < engine.ruleSet(item, rules).needToAccuse) state.found.push('extra-' + state.found.length);
  const right = engine.accuse(state, item.culprit, stages, rules);
  assert.equal(right.state.result, 'right');
  assert.equal(right.state.score, item.rewardPoints);
  const wrongId = item.suspects.find((suspect) => suspect.id !== item.culprit).id;
  const wrong = engine.accuse(state, wrongId, stages, rules);
  assert.equal(wrong.state.result, 'wrong');
  assert.equal(wrong.state.score, 0);
});

test('stages unlock one after another unless the rule says open', () => {
  const closed = engine.stagesFor([], stages, rules);
  assert.equal(closed[0].unlocked, true);
  assert.equal(closed[1].unlocked, false);
  const after = engine.stagesFor([stages[0].id], stages, rules);
  assert.equal(after[1].unlocked, true);
  const open = engine.stagesFor([], stages, { ...rules, unlockRule: 'open' });
  assert.equal(open[2].unlocked, true);
});

test('the case clock closes actions after its time', () => {
  const item = stage('last-night');
  const timed = { ...rules, timerMinutes: 10 };
  const state = engine.freshState(item.id, stages, timed);
  state.startedAt = new Date(Date.now() - 11 * 60000).toISOString();
  const result = engine.examine(state, firstRoom(item).objects[0].id, stages, timed);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'time_up');
});

test('a stage can override the global rules', () => {
  const item = { ...stage('last-night'), clueScore: 25, needToAccuse: 3, actionBudget: 7 };
  const numbers = engine.ruleSet(item, rules);
  assert.equal(numbers.cluePoints, 25);
  assert.equal(numbers.needToAccuse, 3);
  assert.equal(numbers.actionBudget, 7);
});
