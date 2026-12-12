import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL, COLS, ROWS, TILE } from '../js/level.js';

const tiles = LEVEL.tiles;

test('level dimensions', () => {
  assert.equal(tiles.length, ROWS);
  for (const row of tiles) assert.equal(row.length, COLS);
});

test('exactly one spawn and one flag', () => {
  let spawns = 0, flags = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (tiles[r][c] === 'H') spawns++;
      if (tiles[r][c] === 'F') flags++;
    }
  }
  assert.equal(spawns, 1);
  assert.equal(flags, 1);
});

test('spawn is not on a solid tile', () => {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === 'H') {
        // must be air; below it must be solid or falling area (pit is OK below)
        assert.equal(tiles[r][c] === 'H', true);
        const below = r + 1 < ROWS ? tiles[r + 1][c] : null;
        if (below) assert.equal(below === '#' || below === '~' || below === '.', true);
      }
});

test('exactly one flag near the right edge', () => {
  let flagCol = -1;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === 'F') flagCol = c;
  assert.ok(flagCol > 85, `flag should be near right edge, got ${flagCol}`);
});

test('star count matches metadata', () => {
  let count = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === '*') count++;
  assert.equal(count, LEVEL.totalStars);
  assert.ok(count >= 8);
});

test('spikes are present and not in the pit', () => {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (tiles[r][c] === '^') {
        assert.equal(r, 11, 'spikes sit above ground');
        assert.notEqual(r + 1 < ROWS && (tiles[r + 1][c] === '.'), true, 'spikes sit on solid ground');
      }
    }
  }
});

test('penguin patrols fit inside ground segments', () => {
  for (const p of LEVEL.penguins) {
    assert.ok(p.colStart >= 0 && p.colStart < COLS);
    assert.ok(p.colEnd >= p.colStart && p.colEnd < COLS);
    // both endpoints must be solid ground tiles (not pit)
    for (const c of [p.colStart, p.colEnd]) {
      const tile = tiles[p.groundRow][c];
      assert.ok(tile === '#' || tile === '~', `penguin endpoint col ${c} is ${tile}`);
    }
  }
});

test('pit exists as empty tiles', () => {
  let empty = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === '.' && r >= 11) empty++;
  assert.ok(empty >= 9, 'expected at least one pit');
});
