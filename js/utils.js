// Pure helpers — no imports, attaches to window.GD (browser) / globalThis (node vm tests)
(function (global) {
  const utils = {};

  utils.clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  utils.lerp = (a, b, t) => a + (b - a) * t;

  utils.aabb = (ax, ay, aw, ah, bx, by, bw, bh) =>
    ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  // Moves `current` toward `target` at `delta` px/s per second. Never overshoots.
  utils.accel = (current, target, delta, dt) => {
    if (current < target) return Math.min(target, current + delta * dt);
    if (current > target) return Math.max(target, current - delta * dt);
    return current;
  };

  utils.tileToPx = (tile, size) => tile * size;
  utils.pxToTile = (px, size) => Math.floor(px / size);

  utils.footTileRow = (yPx, heightPx, size) => Math.floor((yPx + heightPx) / size);

  utils.isSolidChar = (c) => c === '#' || c === '~';
  utils.isIceChar = (c) => c === '~';
  utils.isSpikeChar = (c) => c === '^';
  utils.isStarChar = (c) => c === '*';
  utils.isFlagChar = (c) => c === 'F';
  utils.isSpawnChar = (c) => c === 'H';

  utils.runDir = (inputAxis, dir) => (inputAxis !== 0 ? inputAxis : dir);

  utils.timeDisplay = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  global.GD = global.GD || {};
  global.GD.utils = utils;
})(typeof window !== 'undefined' ? window : globalThis);
