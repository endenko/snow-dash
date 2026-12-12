// Pixel-art sprites — human-authored low-res grid art, nearest-neighbor scaled.
// Technique reference: chibi32-lib / classic pixel pipelines — solid blocks + 1px outline.
(function (global) {
  'use strict';

  // ---------------- shared helpers ----------------
  function px(ctx, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  const TAU = Math.PI * 2;

  // ---------------- chibi girl palette ----------------
  const C = {
    outline: '#2a2440',
    hair: '#f2f5ff',
    hairShade: '#c9d2ea',
    hairHi: '#ffffff',
    skin: '#ffdfcc',
    skinShade: '#ecc0a9',
    eye: '#1b2340',
    eyeBlue: '#3d7bed',
    eyeHi: '#ffffff',
    blush: '#ff9fb2',
    mouth: '#b85c4e',
    hoodie: '#ff6e8e',
    hoodieDark: '#e0486a',
    hoodieHi: '#ffa2b6',
    fur: '#ffffff',
    scarf: '#e0486a',
    scarfTail: '#ffc2cf',
    pants: '#333c58',
    boot: '#5c4a86',
    bootSole: '#efe6ff',
    bow: '#ff8fa8',
    bowDark: '#e0486a',
    bowHi: '#ffc2cf',
  };

  const W = 30, H = 48;

  function drawChibiInto(ctx, pose, frame) {
    const legPhase = frame % 2;
    const bob = (pose === 'run') ? (legPhase === 0 ? -1 : 0) : 0;
    const bY = bob;

    ctx.clearRect(0, 0, W, H);

    // ---- back hair mass (darker shade, slightly wider, behind face) ----
    px(ctx, 3, 1, 24, 14, C.hairShade);

    // ---- head skin (face) ----
    px(ctx, 6, 7, 18, 12, C.skin);          // face: rows 7-18
    px(ctx, 6, 17, 18, 2, C.skinShade);     // chin shade

    // ---- eyes on the face (visible below the fringe) ----
    px(ctx, 7, 12, 5, 6, C.eye);
    px(ctx, 8, 13, 3, 4, C.eyeBlue);
    px(ctx, 8, 13, 1, 2, C.eyeHi);
    px(ctx, 18, 12, 5, 6, C.eye);
    px(ctx, 19, 13, 3, 4, C.eyeBlue);
    px(ctx, 19, 13, 1, 2, C.eyeHi);

    // ---- blush ----
    px(ctx, 6, 17, 4, 2, C.blush);
    px(ctx, 20, 17, 4, 2, C.blush);

    // ---- small smile ----
    px(ctx, 13, 18, 4, 1, C.mouth);
    px(ctx, 14, 19, 2, 1, C.mouth);

    // ---- hair cap & fringe (over forehead, below side strands) ----
    px(ctx, 3, 1, 24, 9, C.hair);          // full cap: rows 1-9
    px(ctx, 2, 6, 26, 2, C.hair);          // side puff
    px(ctx, 4, 1, 22, 2, C.hairHi);        // top highlight
    px(ctx, 7, 7, 16, 2, C.hair);          // fringe band rows 7-8
    px(ctx, 7, 9, 5, 2, C.hair);           // left swoop
    px(ctx, 18, 9, 5, 2, C.hair);          // right swoop
    px(ctx, 12, 8, 6, 2, C.hairHi);        // center highlight

    // ---- side strands (over face edges, not over eyes) ----
    px(ctx, 3, 9, 2, 7, C.hair);
    px(ctx, 25, 9, 2, 7, C.hair);
    px(ctx, 3, 13, 2, 5, C.hairShade);
    px(ctx, 25, 13, 2, 5, C.hairShade);

    // ---- hair bow (left side, sitting on the fringe edge) ----
    px(ctx, 4, 2, 3, 3, C.bow);        // left wing
    px(ctx, 7, 2, 3, 3, C.bow);        // right wing
    px(ctx, 5, 3, 2, 1, C.bowDark);    // knot
    px(ctx, 4, 2, 1, 1, C.bowHi);

    // ---- neck ----
    px(ctx, 13, 19 + bY, 4, 2, C.skinShade);

    // ---- hoodie body ----
    const tY = 21 + bY;
    px(ctx, 7, tY, 16, 12, C.hoodie);
    px(ctx, 7, tY + 9, 16, 3, C.fur);          // white fur hem
    px(ctx, 7, tY, 3, 12, C.hoodieHi);        // left highlight
    // collar hood
    px(ctx, 9, tY - 2, 12, 3, C.hoodieDark);
    px(ctx, 12, tY - 4, 6, 2, C.fur);          // pom

    // ---- scarf (over collar) ----
    px(ctx, 6, tY - 1, 18, 3, C.scarf);
    px(ctx, 4, tY + 1, 3, 2, C.scarfTail);     // tail
    px(ctx, 3, tY + 3, 3, 2, C.scarfTail);

    // ---- arms & mittens ----
    if (pose === 'run') {
      if (legPhase === 0) {
        px(ctx, 3, tY + 1, 4, 8, C.hoodie);
        px(ctx, 2, tY + 8, 4, 2, C.fur);
        px(ctx, 23, tY + 2, 4, 8, C.hoodie);
        px(ctx, 23, tY + 9, 4, 2, C.fur);
      } else {
        px(ctx, 3, tY + 2, 4, 8, C.hoodie);
        px(ctx, 2, tY + 9, 4, 2, C.fur);
        px(ctx, 23, tY + 1, 4, 8, C.hoodie);
        px(ctx, 23, tY + 8, 4, 2, C.fur);
      }
    } else if (pose === 'jump') {
      px(ctx, 3, tY + 1, 4, 7, C.hoodie);
      px(ctx, 2, tY + 7, 4, 2, C.fur);
      px(ctx, 23, tY + 1, 4, 7, C.hoodie);
      px(ctx, 25, tY + 7, 4, 2, C.fur);
    } else {
      px(ctx, 3, tY + 2, 4, 8, C.hoodie);
      px(ctx, 2, tY + 9, 4, 2, C.fur);
      px(ctx, 23, tY + 2, 4, 8, C.hoodie);
      px(ctx, 25, tY + 9, 4, 2, C.fur);
    }

    // ---- legs & boots ----
    const lY = 33 + bY;
    if (pose === 'run') {
      if (legPhase === 0) {
        px(ctx, 9, lY, 4, 6, C.pants);
        px(ctx, 8, lY + 6, 5, 4, C.boot);
        px(ctx, 8, lY + 9, 5, 2, C.bootSole);
        px(ctx, 17, lY + 1, 4, 5, C.pants);
        px(ctx, 17, lY + 6, 5, 3, C.boot);
        px(ctx, 17, lY + 8, 5, 2, C.bootSole);
      } else {
        px(ctx, 9, lY + 1, 4, 5, C.pants);
        px(ctx, 8, lY + 6, 5, 3, C.boot);
        px(ctx, 8, lY + 8, 5, 2, C.bootSole);
        px(ctx, 17, lY, 4, 6, C.pants);
        px(ctx, 17, lY + 6, 5, 4, C.boot);
        px(ctx, 17, lY + 9, 5, 2, C.bootSole);
      }
    } else if (pose === 'jump' || pose === 'fall') {
      px(ctx, 9, lY + 1, 4, 5, C.pants);
      px(ctx, 8, lY + 6, 5, 3, C.boot);
      px(ctx, 8, lY + 8, 5, 2, C.bootSole);
      px(ctx, 17, lY + 1, 4, 5, C.pants);
      px(ctx, 17, lY + 6, 5, 3, C.boot);
      px(ctx, 17, lY + 8, 5, 2, C.bootSole);
    } else {
      px(ctx, 9, lY, 4, 6, C.pants);
      px(ctx, 8, lY + 6, 5, 4, C.boot);
      px(ctx, 8, lY + 9, 5, 2, C.bootSole);
      px(ctx, 17, lY, 4, 6, C.pants);
      px(ctx, 17, lY + 6, 5, 4, C.boot);
      px(ctx, 17, lY + 9, 5, 2, C.bootSole);
    }
  }

  // ---------------- penguin palette ----------------
  const P = {
    outline: '#1a2338',
    body: '#2c3a5c',
    bodyHi: '#3d4f7a',
    belly: '#f5f8ff',
    wing: '#232e4a',
    beak: '#ffb347',
    beakShade: '#e08a1e',
    foot: '#ffb347',
    footShade: '#e08a1e',
    eye: '#10182a',
    eyeHi: '#ffffff',
    blush: '#ff9fb2',
    scarf: '#ff5a6e',
    scarfTail: '#ffc2cf',
  };

  const PW = 24, PH = 30;

  function drawPenguinInto(ctx, frame, squashed) {
    ctx.clearRect(0, 0, PW, PH);
    if (squashed) {
      // flattened squashed body with scarf
      px(ctx, 3, PH - 9, 18, 9, P.body);
      px(ctx, 4, PH - 8, 16, 7, P.bodyHi);
      px(ctx, 6, PH - 7, 12, 5, P.belly);
      px(ctx, 2, PH - 8, 20, 2, P.scarf);
      px(ctx, 4, PH - 1, 6, 1, P.foot);
      px(ctx, 14, PH - 1, 6, 1, P.foot);
      return;
    }
    const hop = (frame % 2 === 0) ? 1 : 0;
    const by = 1 - hop; // body vertical offset (hop up 1px)
    // body — rounded penguin shape (dark navy)
    px(ctx, 5, by + 2, 14, 3, P.body);
    px(ctx, 4, by + 4, 16, 3, P.body);
    px(ctx, 3, by + 7, 18, 15, P.body);
    px(ctx, 4, by + 21, 16, 2, P.body);
    px(ctx, 5, by + 22, 14, 6, P.body);
    // belly — white rounded patch
    px(ctx, 5, by + 15, 14, 2, P.belly);
    px(ctx, 4, by + 17, 16, 5, P.belly);
    px(ctx, 5, by + 22, 14, 5, P.belly);
    // wings — darker sides
    px(ctx, 1, by + 10, 3, 9, P.wing);
    px(ctx, 20, by + 10, 3, 9, P.wing);
    // scarf — red band + tail
    px(ctx, 4, by + 9, 16, 3, P.scarf);
    px(ctx, 2, by + 8, 3, 2, P.scarfTail);
    px(ctx, 1, by + 10, 3, 2, P.scarfTail);
    // face — dark head area with white eye patches
    px(ctx, 7, by + 1, 10, 5, P.outline);
    // eye patches
    px(ctx, 7, by + 2, 4, 3, P.eye);
    px(ctx, 13, by + 2, 4, 3, P.eye);
    // pupils (light)
    px(ctx, 8, by + 2, 2, 2, P.eyeHi);
    px(ctx, 14, by + 2, 2, 2, P.eyeHi);
    // beak — orange trapezoid
    px(ctx, 9, by + 6, 6, 2, P.beak);
    px(ctx, 10, by + 8, 4, 1, P.beakShade);
    // feet — flush with body bottom
    px(ctx, 4, PH - 2, 7, 2, P.foot);
    px(ctx, 13, PH - 2, 7, 2, P.foot);
  }

  // ---------------- render cache ----------------
  const cache = {};

  function getChibiSprite(pose, frame) {
    const key = `chibi_${pose}_${frame % 2}`;
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const off = c.getContext('2d');
    off.imageSmoothingEnabled = false;
    drawChibiInto(off, pose, frame);
    cache[key] = c;
    return c;
  }

  function getPenguinSprite(frame, squashed) {
    const key = `penguin_${frame % 2}_${squashed ? 's' : 'w'}`;
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    const off = c.getContext('2d');
    off.imageSmoothingEnabled = false;
    drawPenguinInto(off, frame, squashed);
    cache[key] = c;
    return c;
  }

  function drawChibiPixel(ctx, x, groundY, opts = {}) {
    const { dir = 1, frame = 0, pose = 'idle', scale = 1.3, alpha = 1 } = opts;
    const sprite = getChibiSprite(pose, frame);
    const dw = W * scale, dh = H * scale;
    ctx.save();
    ctx.translate(x, groundY);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }

  function drawPenguinPixel(ctx, x, groundY, flip, anim, squashed) {
    const frame = Math.floor(anim * 0.05) % 2;
    const sprite = getPenguinSprite(frame, squashed);
    const scale = 1.7;
    const dw = PW * scale, dh = PH * scale;
    ctx.save();
    ctx.translate(x, groundY);
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }

  // ---------------- pixel tiles / stars / spikes / flag ----------------
  // (hard-edged, low-res blocks — the pixel aesthetic)
  const TS = 40; // logical tile size used for pixel rendering

  function drawTilePixel(ctx, sx, sy, char, size) {
    if (char === '#') {
      // snow block: white cap + soft icy-blue body, hard pixel edges
      ctx.fillStyle = '#eaf3ff';
      ctx.fillRect(sx, sy, size, size);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, size, 8);
      ctx.fillRect(sx, sy + 8, 3, size - 8);
      ctx.fillRect(sx + size - 3, sy + 8, 3, size - 8);
      // subtle body shading
      ctx.fillStyle = '#cfdcef';
      ctx.fillRect(sx + 3, sy + 8, size - 6, size - 8);
      ctx.fillStyle = '#dceaf8';
      ctx.fillRect(sx + 3, sy + 8, size - 6, 6);
      // sparkle dot
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + size * 0.62, sy + size * 0.55, 4, 4);
    } else if (char === '~') {
      // ice block: glossy diagonal sheen
      ctx.fillStyle = '#7fd3ff';
      ctx.fillRect(sx, sy, size, size);
      ctx.fillStyle = '#4ba4e0';
      ctx.fillRect(sx, sy + size - 12, size, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, size, 6);                 // top edge
      // diagonal sheen
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(sx + 8, sy); ctx.lineTo(sx + size - 6, sy + size);
      ctx.lineTo(sx + size - 2, sy + size); ctx.lineTo(sx + 12, sy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(sx + size * 0.58, sy + size * 0.22, 4, 4); // glint
    }
  }

  function drawSpikePixel(ctx, sx, sy, size) {
    const n = 3;
    const w = (size - 8) / n;
    ctx.fillStyle = '#1a2340';
    ctx.fillRect(sx + 4, sy + size - 8, size - 8, 8);
    for (let i = 0; i < n; i++) {
      const x = sx + 4 + i * w;
      ctx.fillStyle = '#3d4f7a';
      ctx.beginPath();
      ctx.moveTo(x + 2, sy + size - 8);
      ctx.lineTo(x + w / 2, sy + 8);
      ctx.lineTo(x + w - 2, sy + size - 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8e6ff';
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 1.5, sy + 10);
      ctx.lineTo(x + w / 2, sy + 8);
      ctx.lineTo(x + w / 2 + 2, sy + 10);
      ctx.lineTo(x + w / 2, sy + 14);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawStarPixel(ctx, cx, cy, size, time) {
    const s = size;
    const pulse = 1 + Math.sin(time * 0.22 + cx * 0.01) * 0.12;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    // sparkle
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 0.22 + cx);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    // 8-point pixel star (crisp blocks)
    ctx.fillStyle = '#ffd25e';
    // center diamond
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.52);
    ctx.lineTo(s * 0.16, -s * 0.12);
    ctx.lineTo(s * 0.52, 0);
    ctx.lineTo(s * 0.16, s * 0.12);
    ctx.lineTo(0, s * 0.52);
    ctx.lineTo(-s * 0.16, s * 0.12);
    ctx.lineTo(-s * 0.52, 0);
    ctx.lineTo(-s * 0.16, -s * 0.12);
    ctx.closePath();
    ctx.fill();
    // inner shine
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.3);
    ctx.lineTo(s * 0.1, -s * 0.07);
    ctx.lineTo(s * 0.3, 0);
    ctx.lineTo(s * 0.1, s * 0.07);
    ctx.lineTo(0, s * 0.3);
    ctx.lineTo(-s * 0.1, s * 0.07);
    ctx.lineTo(-s * 0.3, 0);
    ctx.lineTo(-s * 0.1, -s * 0.07);
    ctx.closePath();
    ctx.fill();
    // center
    ctx.fillStyle = '#ffd25e';
    ctx.fillRect(-s * 0.1, -s * 0.1, s * 0.2, s * 0.2);
    ctx.restore();
  }

  // flag: waving pennant
  function drawFlagPixel(ctx, x, groundY, time) {
    const poleH = 92;
    const top = groundY - poleH;
    ctx.fillStyle = '#5b3d8c';
    ctx.fillRect(x - 3, top, 6, poleH);
    ctx.fillStyle = '#8a5fc0';
    ctx.fillRect(x - 2, top, 2, poleH);
    // pole ball
    ctx.fillStyle = '#ffd25e';
    ctx.beginPath(); ctx.arc(x, top, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(x - 1.4, top - 1.4, 1.8, 0, TAU); ctx.fill();
    // pennant — waving quad
    const w = 42, h = 24, segs = 6;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const ph0 = time * 0.008 + t0 * 2.4;
      const ph1 = time * 0.008 + t1 * 2.4;
      const y0 = top + 6 + Math.sin(ph0) * 3;
      const y1 = top + 6 + Math.sin(ph1) * 3;
      ctx.fillStyle = i % 2 === 0 ? '#e8485f' : '#ffd25e';
      ctx.beginPath();
      ctx.moveTo(x + 3 + t0 * w, y0);
      ctx.lineTo(x + 3 + t1 * w, y1);
      ctx.lineTo(x + 3 + t1 * w, y1 + h);
      ctx.lineTo(x + 3 + t0 * w, y0 + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + 3, top + 6, 40, 2);
  }

  global.GD = global.GD || {};
  global.GD.pixel = {
    drawChibiPixel,
    drawPenguinPixel,
    getChibiSprite,
    getPenguinSprite,
    drawTilePixel,
    drawSpikePixel,
    drawStarPixel,
    drawFlagPixel,
    W, H, PW, PH,
  };
})(typeof window !== 'undefined' ? window : globalThis);
