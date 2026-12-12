import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp, lerp, aabb, accel, tileToPx, pxToTile,
  isSolidChar, isIceChar, isSpikeChar, isStarChar, isFlagChar, isSpawnChar, timeDisplay,
} from '../js/utils.js';

test('clamp bounds values', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(99, 0, 10), 10);
});

test('lerp interpolates', () => {
  assert.equal(lerp(0, 10, 0.5), 5);
  assert.equal(lerp(0, 10, 0), 0);
  assert.equal(lerp(0, 10, 1), 10);
});

test('aabb intersection basics', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 5, y: 5, w: 10, h: 10 };
  const c = { x: 20, y: 0, w: 10, h: 10 };
  assert.equal(aabb(a.x, a.y, a.w, a.h, b.x, b.y, b.w, b.h), true);
  assert.equal(aabb(a.x, a.y, a.w, a.h, c.x, c.y, c.w, c.h), false);
});

test('accel moves toward target, never overshoots', () => {
  assert.equal(accel(0, 100, 40, 1), 40);
  assert.equal(accel(95, 100, 40, 1), 100);      // never overshoot
  assert.equal(accel(100, 0, 40, 1), 60);
  assert.equal(accel(100, 0, 40, 1), 60);
  assert.equal(accel(100, 100, 40, 1), 100);
});

test('tile math', () => {
  assert.equal(tileToPx(3, 40), 120);
  assert.equal(pxToTile(120, 40), 3);
});

test('tile char classification', () => {
  assert.equal(isSolidChar('#'), true);
  assert.equal(isSolidChar('~'), true);
  assert.equal(isSolidChar('.'), false);
  assert.equal(isIceChar('~'), true);
  assert.equal(isSpikeChar('^'), true);
  assert.equal(isStarChar('*'), true);
  assert.equal(isFlagChar('F'), true);
  assert.equal(isSpawnChar('H'), true);
});

test('timeDisplay formats mm:ss', () => {
  assert.equal(timeDisplay(0), '00:00');
  assert.equal(timeDisplay(5), '00:05');
  assert.equal(timeDisplay(65), '01:05');
  assert.equal(timeDisplay(3599), '59:59');
});
