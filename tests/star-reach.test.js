import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGlobal } from './load.js';

const sandbox = loadGlobal('js/level.js');
const LEVEL = sandbox.GD.level;
const tiles = LEVEL.tiles;
const ROWS = LEVEL.rows, COLS = LEVEL.cols;

// Reachable star rows:
//  - row 11: grounded run collection (player box [434,480] vs star box [448,472])
//  - rows 7-10: jump collection (player arc sweeps [266,480] vertically)
// Row 5-6 would be ABOVE the jump apex — unreachable.
test('all stars are in jump-reachable rows (7-11)', () => {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === '*') {
        assert.ok(r >= 7 && r <= 11, `star at (${c},${r}) is unreachable (row ${r})`);
      }
});

test('grounded stars at row 11 (collectible by running)', () => {
  let grounded = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (tiles[r][c] === '*' && r === 11) grounded++;
  assert.ok(grounded >= 3, `expected at least 3 grounded stars, got ${grounded}`);
});

test('pit is narrow enough to clear with a full jump (<= 120px)', () => {
  // find contiguous groundless columns at the lowest ground rows
  let pitWidth = 0, maxPit = 0;
  for (let c = 0; c < COLS; c++) {
    const groundRow = 12;
    const empty = tiles[groundRow][c] === '.';
    if (empty) { pitWidth++; maxPit = Math.max(maxPit, pitWidth); }
    else pitWidth = 0;
  }
  assert.ok(maxPit * 40 <= 120, `pit too wide: ${maxPit} cols (${maxPit * 40}px)`);
});
