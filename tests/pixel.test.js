import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGlobal } from './load.js';

const sandbox = loadGlobal('js/pixel.js');
const pixel = sandbox.GD && sandbox.GD.pixel;

test('pixel-art module exposes the expected exports', () => {
  assert.ok(pixel, 'GD.pixel must be defined');
  for (const fn of ['drawChibiPixel', 'drawPenguinPixel', 'drawTilePixel', 'drawSpikePixel', 'drawStarPixel', 'drawFlagPixel', 'getChibiSprite', 'getPenguinSprite']) {
    assert.equal(typeof pixel[fn], 'function', `missing export: ${fn}`);
  }
});

test('chibi sprite dimensions are 30x48 (classic chibi proportions)', () => {
  assert.equal(pixel.W, 30);
  assert.equal(pixel.H, 48);
});

test('penguin sprite dimensions are 24x30', () => {
  assert.equal(pixel.PW, 24);
  assert.equal(pixel.PH, 30);
});
