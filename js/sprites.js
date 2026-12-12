// Canvas drawing — pure functions, no game state.
// drawChibi / drawPenguin / drawStar / drawSpike / drawFlag / drawTile / drawBackground

export function drawBackground(ctx, camX, width, height, time, stars) {
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, '#0a1230');
  g.addColorStop(0.45, '#16324f');
  g.addColorStop(1, '#2b5583');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // stars in the night sky
  for (const s of stars) {
    const twinkle = 0.5 + Math.sin(time * 2 + s.phase) * 0.5;
    ctx.globalAlpha = 0.25 + twinkle * 0.75;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x * width, s.y * height * 0.45, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // moon
  const mx = width * 0.82, my = height * 0.18;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  glow.addColorStop(0, 'rgba(255,244,214,0.5)');
  glow.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(mx, my, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f9f1d6';
  ctx.beginPath(); ctx.arc(mx, my, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,190,160,0.4)';
  ctx.beginPath(); ctx.arc(mx - 10, my - 6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 12, my + 8, 4, 0, Math.PI * 2); ctx.fill();

  // distant mountains (parallax 0.15)
  drawMountains(ctx, camX * 0.15, width, height, '#1d3a5c', 0.55, 0.9);
  // nearer mountains (parallax 0.3)
  drawMountains(ctx, camX * 0.3, width, height, '#274b6e', 0.75, 0.5);

  // pine trees band (parallax 0.45)
  drawTrees(ctx, camX * 0.45, width, height, time);
}

function drawMountains(ctx, parallaxX, w, h, color, baseY, alpha) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const base = h * baseY;
  const period = 380;
  const offset = ((parallaxX % period) + period) % period;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let i = -1; i < w / period + 1; i++) {
    const x0 = i * period - offset;
    const midX = x0 + period / 2;
    const seed = i * 1.7 + 0.4;
    const peakH = 110 + Math.abs(Math.sin(seed)) * 120;
    ctx.lineTo(midX - 140, base);
    ctx.lineTo(midX, base - peakH);
    ctx.lineTo(midX + 140, base);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawTrees(ctx, parallaxX, w, h, time) {
  const baseY = h * 0.905;
  const period = 150;
  const offset = ((parallaxX % period) + period) % period;
  ctx.fillStyle = '#0d2c3d';
  for (let i = -1; i < w / period + 2; i++) {
    const cx = i * period + period / 2 - offset;
    const seed = i * 2.3 + 0.7;
    const treeH = 55 + Math.abs(Math.sin(seed)) * 38;
    const treeW = 34 + Math.abs(Math.cos(seed * 1.3)) * 14;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - treeH);
    ctx.lineTo(cx - treeW / 2, baseY);
    ctx.lineTo(cx + treeW / 2, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - treeH);
    ctx.lineTo(cx - treeW * 0.28, baseY - treeH * 0.55);
    ctx.lineTo(cx + treeW * 0.28, baseY - treeH * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0d2c3d';
  }
}

// ---------- tiles ----------
export function drawTile(ctx, sx, sy, char, size, time) {
  if (char === '#') {
    // snow block
    ctx.fillStyle = '#cfe2f6';
    ctx.fillRect(sx, sy, size, size);
    ctx.fillStyle = '#eef5ff';
    ctx.fillRect(sx, sy, size, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, size, 4);
    ctx.strokeStyle = '#a9c4e5';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 1, sy + 1, size - 2, size - 2);
  } else if (char === '~') {
    // ice block — glossy
    const g = ctx.createLinearGradient(sx, sy, sx + size, sy + size);
    g.addColorStop(0, '#a8ddff');
    g.addColorStop(0.5, '#6ab9f0');
    g.addColorStop(1, '#4c94d6');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(sx + 6, sy); ctx.lineTo(sx + size - 12, sy + size);
    ctx.lineTo(sx + size - 2, sy + size); ctx.lineTo(sx + 12, sy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 2, sy + 2, size - 4, size - 4);
    // glint sparkle
    const glint = (time * 0.0015 + (sx * 0.13 + sy * 0.07)) % 1;
    if (glint < 0.12) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 1 - glint / 0.12;
      ctx.fillRect(sx + size * 0.6, sy + size * 0.2, 2, 2);
      ctx.globalAlpha = 1;
    }
  }
}

export function drawSpike(ctx, sx, sy, size) {
  // 3 ice spikes
  for (let i = 0; i < 3; i++) {
    const x = sx + (i + 0.5) * (size / 3);
    const y = sy + size;
    const w = size / 3;
    const h = size * 0.82;
    ctx.fillStyle = '#9fd3ff';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.42, y);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w * 0.42, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dff2ff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // snow cap
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y - h + 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawStar(ctx, cx, cy, size, time) {
  const pulse = 1 + Math.sin(time * 0.004 + cx * 0.05) * 0.18;
  const r1 = size * 0.5 * pulse, r2 = size * 0.22 * pulse;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(255,215,90,0.7)';
  ctx.shadowBlur = 12 * pulse;
  ctx.fillStyle = '#ffd25e';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFlag(ctx, x, groundY, time) {
  // pole
  ctx.strokeStyle = '#8b9bb8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.lineTo(x, groundY - 78);
  ctx.stroke();
  // base
  ctx.fillStyle = '#6b7a93';
  ctx.beginPath();
  ctx.ellipse(x, groundY, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // wave flag triangle
  const wave = Math.sin(time * 0.005) * 6;
  ctx.fillStyle = '#ff6b8a';
  ctx.beginPath();
  ctx.moveTo(x, groundY - 78);
  ctx.quadraticCurveTo(x + 24, groundY - 70 + wave, x + 44, groundY - 62 + wave * 1.6);
  ctx.lineTo(x, groundY - 52);
  ctx.closePath();
  ctx.fill();
  // star on flag
  ctx.fillStyle = '#ffd25e';
  ctx.beginPath();
  ctx.arc(x + 12, groundY - 68 + wave * 0.6, 4, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- characters ----------

export function drawPenguin(ctx, x, groundY, flip, anim, squashed) {
  ctx.save();
  ctx.translate(x, groundY);
  if (flip) ctx.scale(-1, 1);
  const hop = squashed ? 0 : Math.max(0, Math.sin(anim * 0.02)) * 2;
  if (squashed) {
    ctx.scale(1.25, 0.45);
  }
  ctx.translate(0, -hop);
  // feet
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.ellipse(-6, -2, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -2, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  // body
  ctx.fillStyle = '#2b3a55';
  ctx.beginPath(); ctx.ellipse(0, -20, 14, 19, 0, 0, Math.PI * 2); ctx.fill();
  // belly
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(0, -16, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  // face
  ctx.fillStyle = '#2b3a55';
  ctx.beginPath(); ctx.arc(0, -30, 7, 0, Math.PI * 2); ctx.fill();
  // eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-2.4, -32, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2.4, -32, 1.6, 0, Math.PI * 2); ctx.fill();
  // beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-2.5, -28); ctx.lineTo(2.5, -28); ctx.lineTo(0, -23.5);
  ctx.closePath(); ctx.fill();
  // blush
  ctx.fillStyle = 'rgba(255,120,140,0.5)';
  ctx.beginPath(); ctx.ellipse(-5.5, -28, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5.5, -28, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- the chibi anime girl: white bob hair + big blue eyes ----------
export function drawChibi(ctx, x, groundY, opts = {}) {
  const {
    dir = 1,
    frame = 0,          // animation clock
    pose = 'idle',      // idle | run | jump | fall | hurt
    alpha = 1,
    scale = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, groundY);
  if (dir < 0) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // shadow (drawn at feet level)
  ctx.fillStyle = 'rgba(10,20,40,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = pose === 'run'
    ? Math.abs(Math.sin(frame * 0.018)) * 2.5
    : pose === 'idle'
      ? Math.sin(frame * 0.004) * 1.2
      : pose === 'jump' ? -1.5
      : 0;

  ctx.translate(0, bob);

  // --- legs + boots (alternate for run) ---
  const runT = Math.sin(frame * 0.018);
  const phaseA = runT;
  const phaseB = -runT;
  const legLift = (lift) => (pose === 'run' ? Math.max(0, lift) * 6 : pose === 'jump' ? 4 : 0);
  const legA = legLift(phaseA), legB = legLift(phaseB);

  // back leg
  drawLeg(ctx, 4, legB, '#3a4258');
  // front leg
  drawLeg(ctx, -4, legA, '#2c3245');

  // --- body (pink hoodie + white fur trim) ---
  const hoodY = -22;
  ctx.fillStyle = '#ff7d9c';
  roundRect(ctx, -8, hoodY, 16, 14, 5);
  ctx.fill();
  // white fur trim at bottom of hoodie
  ctx.fillStyle = '#fff5f8';
  ctx.fillRect(-8, hoodY + 10, 16, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  roundRect(ctx, -8, hoodY + 10, 3, 4, 2); ctx.fill();
  roundRect(ctx, 5, hoodY + 10, 3, 4, 2); ctx.fill();
  // tiny puffy buttons
  ctx.fillStyle = '#fff5f8';
  ctx.beginPath(); ctx.arc(-2, hoodY + 5, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, hoodY + 5, 1.7, 0, Math.PI * 2); ctx.fill();

  // --- scarf (red-pink, flowing behind) ---
  const scarfSway = Math.sin(frame * 0.006 + 1) * 2 + (pose === 'run' ? -2 : 0);
  ctx.fillStyle = '#e84a6c';
  roundRect(ctx, -8, hoodY - 2, 16, 3.4, 1.7); ctx.fill();
  ctx.save();
  ctx.translate(-8, hoodY + 0.5);
  ctx.rotate(Math.sin(frame * 0.005 + 2) * 0.18);
  ctx.fillStyle = '#ffacc2';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-9, 2 + scarfSway, -15, 1 + scarfSway);
  ctx.lineTo(-15, 5 + scarfSway);
  ctx.quadraticCurveTo(-8, 6 + scarfSway, 0, 3);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // --- arms (mittens) ---
  const armSwing = pose === 'run' ? Math.sin(frame * 0.018) * 0.7 : 0;
  ctx.strokeStyle = '#ff7d9c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  // back arm
  const armSwingB = -armSwing;
  ctx.beginPath();
  ctx.moveTo(5, hoodY + 3);
  ctx.lineTo(9 + Math.sin(armSwingB) * 2, hoodY + 8 + Math.cos(armSwingB) * 2);
  ctx.stroke();
  // front arm
  ctx.beginPath();
  ctx.moveTo(-5, hoodY + 3);
  ctx.lineTo(-9 - Math.sin(armSwing) * 2, hoodY + 8 + Math.cos(armSwing) * 2);
  ctx.stroke();
  // mittens
  ctx.fillStyle = '#fff5f8';
  ctx.beginPath(); ctx.arc(9 + Math.sin(armSwingB) * 2, hoodY + 8 + Math.cos(armSwingB) * 2 + 1.5, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-9 - Math.sin(armSwing) * 2, hoodY + 8 + Math.cos(armSwing) * 2 + 1.5, 2.6, 0, Math.PI * 2); ctx.fill();

  // --- head & hair ---
  const headY = -32;
  // white bob: back mass
  ctx.fillStyle = '#f0f4ff';
  ctx.beginPath();
  ctx.ellipse(0, headY, 14.5, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // face
  ctx.fillStyle = '#ffe9dc';
  ctx.beginPath();
  ctx.ellipse(0, headY + 1, 11.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // fringe (white swoop across forehead)
  ctx.fillStyle = '#f3f7ff';
  ctx.beginPath();
  ctx.ellipse(0, headY - 5.5, 12, 5.5, 0, Math.PI, Math.PI * 2, false);
  ctx.fill();
  // little curls at sides
  ctx.beginPath(); ctx.arc(-11.5, headY - 2, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11.5, headY - 2, 4.2, 0, Math.PI * 2); ctx.fill();

  // --- eyes: big anime blue eyes ---
  const eyeSpread = 4.6;
  const eyeH = 6.2;
  const eyeW = 3.3;
  for (const side of [-1, 1]) {
    const ex = side * eyeSpread;
    const ey = headY + 1.5;
    // dark lash outline
    ctx.fillStyle = '#1e2a44';
    ctx.beginPath(); ctx.ellipse(ex, ey, eyeW + 0.6, eyeH / 2 + 1.1, 0, 0, Math.PI * 2); ctx.fill();
    // iris
    const ig = ctx.createLinearGradient(ex, ey - eyeH / 2, ex, ey + eyeH / 2);
    ig.addColorStop(0, '#7dd3fc');
    ig.addColorStop(0.45, '#3b82f6');
    ig.addColorStop(1, '#1e40af');
    ctx.fillStyle = ig;
    ctx.beginPath(); ctx.ellipse(ex, ey + 0.3, eyeW, eyeH / 2, 0, 0, Math.PI * 2); ctx.fill();
    // highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ex - 0.9, ey - 2.1, 1.15, 1.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 0.9, ey + 1.7, 0.6, 0, Math.PI * 2); ctx.fill();
  }

  // --- blush ---
  ctx.fillStyle = 'rgba(255,140,160,0.55)';
  ctx.beginPath(); ctx.ellipse(-6.4, headY + 5.6, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6.4, headY + 5.6, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();

  // --- nose + mouth ---
  ctx.fillStyle = '#f4a988';
  ctx.beginPath(); ctx.arc(0, headY + 5.3, 0.85, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c86b5c';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(0, headY + 6.6, 1.7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  // --- side hair strands ---
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.moveTo(-11.5, headY - 6);
  ctx.quadraticCurveTo(-14, headY + 8, -11.5, headY + 13.5);
  ctx.lineTo(-8.5, headY + 12);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11.5, headY - 6);
  ctx.quadraticCurveTo(14, headY + 8, 11.5, headY + 13.5);
  ctx.lineTo(8.5, headY + 12);
  ctx.closePath(); ctx.fill();

  // --- bow on hair side ---
  ctx.save();
  ctx.translate(10.5, headY - 8.5);
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-5.5, -3.6); ctx.lineTo(-5.5, 3.6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5.5, -3.6); ctx.lineTo(5.5, 3.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb3c6';
  ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawLeg(ctx, halfWidth, lift, color) {
  // tiny leg + white boot
  const hipY = -10;
  const footY = -1 - lift;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(halfWidth, hipY);
  ctx.lineTo(halfWidth, footY - 3);
  ctx.stroke();
  // boot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(halfWidth + 0.5, footY - 1.6, 4.6, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd0da';
  ctx.fillRect(halfWidth - 3.4, footY - 2.2, 7.6, 1.7);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- snow flakes ----------
export function makeSnowFlakes(n, w, h) {
  const flakes = [];
  for (let i = 0; i < n; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.6,
      vy: 22 + Math.random() * 55,
      vx: -8 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      depth: 0.35 + Math.random() * 0.65, // parallax factor
    });
  }
  return flakes;
}

export function drawSnowFlakes(ctx, flakes, w, h, dt, time) {
  for (const f of flakes) {
    f.y += f.vy * dt;
    f.x += (f.vx + Math.sin(time * 0.002 + f.phase) * 14) * dt;
    if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
    if (f.x < -6) f.x = w + 6;
    if (f.x > w + 6) f.x = -6;
    ctx.globalAlpha = f.depth * 0.85;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- particles ----------
export function makeBurst(x, y, color, n = 10, power = 120) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = power * (0.4 + Math.random() * 1.2);
    parts.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 60,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.8,
      size: 2 + Math.random() * 3,
      color,
      grav: 320,
    });
  }
  return parts;
}

export function updateParticles(parts, dt) {
  for (const p of parts) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.grav * dt;
  }
  return parts.filter((p) => p.life > 0);
}

export function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}
