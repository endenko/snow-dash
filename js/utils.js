// Pure helpers — tested with node --test

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function accel(current, target, delta, dt) {
  // Moves `current` toward `target` at `delta` px/s per second. Never overshoots.
  if (current < target) return Math.min(target, current + delta * dt);
  if (current > target) return Math.max(target, current - delta * dt);
  return current;
}

export function tileToPx(tile, size) {
  return tile * size;
}

export function pxToTile(px, size) {
  return Math.floor(px / size);
}

// discrete integer env helpers used by collision in the game
export function footTileRow(yPx, heightPx, size) {
  return Math.floor((yPx + heightPx) / size);
}

export function isSolidChar(c) {
  return c === '#' || c === '~';
}

export function isIceChar(c) {
  return c === '~';
}

export function isSpikeChar(c) {
  return c === '^';
}

export function isStarChar(c) {
  return c === '*';
}

export function isFlagChar(c) {
  return c === 'F';
}

export function isSpawnChar(c) {
  return c === 'H';
}

export function runDir(inputAxis, dir) {
  return inputAxis !== 0 ? inputAxis : dir;
}

export function timeDisplay(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
