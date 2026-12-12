import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGlobal } from './load.js';

const sandbox = loadGlobal('js/utils.js');
const utils = sandbox.GD.utils;

test('clamp bounds values', () => {
  assert.equal(utils.clamp(5, 0, 10), 5);
  assert.equal(utils.clamp(-3, 0, 10), 0);
  assert.equal(utils.clamp(99, 0, 10), 10);
});

test('lerp interpolates', () => {
  assert.equal(utils.lerp(0, 10, 0.5), 5);
  assert.equal(utils.lerp(0, 10, 0), 0);
  assert.equal(utils.lerp(0, 10, 1), 10);
});

test('aabb intersection basics', () => {
  assert.equal(utils.aabb(0, 0, 10, 10, 5, 5, 10, 10), true);
  assert.equal(utils.aabb(0, 0, 10, 10, 20, 0, 10, 10), false);
});

test('accel moves toward target, never overshoots', () => {
  assert.equal(utils.accel(0, 100, 40, 1), 40);
  assert.equal(utils.accel(95, 100, 40, 1), 100);
  assert.equal(utils.accel(100, 0, 40, 1), 60);
  assert.equal(utils.accel(100, 100, 40, 1), 100);
});

test('tile math', () => {
  assert.equal(utils.tileToPx(3, 40), 120);
  assert.equal(utils.pxToTile(120, 40), 3);
});

test('tile char classification', () => {
  assert.equal(utils.isSolidChar('#'), true);
  assert.equal(utils.isSolidChar('~'), true);
  assert.equal(utils.isSolidChar('.'), false);
  assert.equal(utils.isIceChar('~'), true);
  assert.equal(utils.isSpikeChar('^'), true);
  assert.equal(utils.isStarChar('*'), true);
  assert.equal(utils.isFlagChar('F'), true);
  assert.equal(utils.isSpawnChar('H'), true);
});

test('timeDisplay formats mm:ss', () => {
  assert.equal(utils.timeDisplay(0), '00:00');
  assert.equal(utils.timeDisplay(5), '00:05');
  assert.equal(utils.timeDisplay(65), '01:05');
  assert.equal(utils.timeDisplay(3599), '59:59');
});
