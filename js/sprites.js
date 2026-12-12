// Canvas drawing — saved to window.GD.sprites (browser / vm tests)
(function (global) {
// Canvas drawing — high-quality cute anime winter chibi style.

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, camX, width, height, time, stars, aurora = true) {
  // sky — deep teal night with ice-blue horizon
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, '#06122b');
  g.addColorStop(0.42, '#0e2547');
  g.addColorStop(0.72, '#1d466c');
  g.addColorStop(1, '#2d5d85');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // aurora band (subtle, top area)
  if (aurora) {
    const bandY = height * 0.16;
    const band = ctx.createLinearGradient(0, bandY - 24, 0, bandY + 120);
    band.addColorStop(0, 'rgba(110,255,190,0)');
    band.addColorStop(0.45, 'rgba(110,255,190,0.10)');
    band.addColorStop(1, 'rgba(110,255,190,0)');
    ctx.fillStyle = band;
    ctx.beginPath();
    ctx.moveTo(0, bandY + 34);
    for (let x = 0; x <= width; x += 24) {
      const y = bandY + 34 + Math.sin((x * 0.008) + time * 0.6) * 30 + Math.sin(x * 0.021 + time * 0.9) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, bandY - 60);
    ctx.lineTo(0, bandY - 60);
    ctx.closePath();
    ctx.fill();

    // aurora pink/blue tail
    const band2 = ctx.createLinearGradient(0, bandY - 10, 0, bandY + 80);
    band2.addColorStop(0, 'rgba(190,120,255,0)');
    band2.addColorStop(0.5, 'rgba(190,120,255,0.06)');
    band2.addColorStop(1, 'rgba(190,120,255,0)');
    ctx.fillStyle = band2;
    ctx.fillRect(0, bandY - 10, width, 100);
  }

  // stars in the sky
  for (const s of stars) {
    const twinkle = 0.5 + Math.sin(time * 2.2 + s.phase) * 0.5;
    const alpha = 0.3 + twinkle * 0.7;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#eaf6ff';
    ctx.beginPath();
    ctx.arc(s.x * width, s.y * height * 0.5, s.r, 0, TAU);
    ctx.fill();
    if (s.r > 1.7) {
      // 4-point sparkle cross
      ctx.strokeStyle = `rgba(234,246,255,${alpha * 0.7})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(s.x * width - s.r * 3, s.y * height * 0.5);
      ctx.lineTo(s.x * width + s.r * 3, s.y * height * 0.5);
      ctx.moveTo(s.x * width, s.y * height * 0.5 - s.r * 3);
      ctx.lineTo(s.x * width, s.y * height * 0.5 + s.r * 3);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // moon with glow + crater detail
  const mx = width * 0.82, my = height * 0.17;
  const glow = ctx.createRadialGradient(mx, my, 6, mx, my, 110);
  glow.addColorStop(0, 'rgba(255,244,214,0.55)');
  glow.addColorStop(0.4, 'rgba(255,244,214,0.16)');
  glow.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(mx, my, 110, 0, TAU); ctx.fill();
  const moonGrad = ctx.createRadialGradient(mx - 8, my - 8, 6, mx, my, 34);
  moonGrad.addColorStop(0, '#fffaf0');
  moonGrad.addColorStop(0.7, '#f7ecc8');
  moonGrad.addColorStop(1, '#e5d4a5');
  ctx.fillStyle = moonGrad;
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,120,0.32)';
  ctx.beginPath(); ctx.arc(mx - 12, my - 7, 6.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 11, my + 9, 4.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 2, my - 14, 3, 0, TAU); ctx.fill();

  // far mountains — snowy peaks
  drawMountainLayer(ctx, camX * 0.12, width, height, '#132c49', 0.58, 1.0, '#9cc2e6', 0.55);
  // near mountains
  drawMountainLayer(ctx, camX * 0.26, width, height, '#1d3f61', 0.74, 0.85, '#7faed9', 0.6);
  // pine band with snowy tips
  drawTrees(ctx, camX * 0.42, width, height, time);
}

function drawMountainLayer(ctx, parallaxX, w, h, color, baseY, peakScale, snowColor, snowAlpha) {
  const base = h * baseY;
  const period = 400;
  const offset = ((parallaxX % period) + period) % period;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-50, h);
  for (let i = -2; i < w / period + 2; i++) {
    const x0 = i * period - offset;
    const peakX = x0 + period * 0.5;
    const peakH = (120 + Math.abs(Math.sin(i * 1.93 + 0.4)) * 150) * peakScale;
    const valleyH = 34 + Math.abs(Math.sin(i * 1.1)) * 30;
    const jag = Math.abs(Math.cos(i * 2.6)) * 30;
    // left slope with slight jag
    const midX = x0 + period * 0.25;
    ctx.lineTo(x0 - 60, base);
    ctx.lineTo(midX, base - valleyH - jag);
    ctx.lineTo(peakX, base - peakH);
    ctx.lineTo(x0 + period * 0.78, base - valleyH * 0.7);
    ctx.lineTo(x0 + period + 60, base);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(w + 50, h);
  ctx.closePath();
  ctx.fill();

  // snow caps on peaks
  ctx.globalAlpha = snowAlpha;
  ctx.fillStyle = snowColor;
  for (let i = -2; i < w / period + 2; i++) {
    const x0 = i * period - offset;
    const peakX = x0 + period * 0.5;
    const peakH = (120 + Math.abs(Math.sin(i * 1.93 + 0.4)) * 150) * peakScale;
    const capH = 34 * peakScale + Math.abs(Math.sin(i * 3.3)) * 16;
    const capW = capH * 1.8;
    ctx.beginPath();
    ctx.moveTo(peakX, base - peakH);
    ctx.lineTo(peakX - capW, base - peakH + capH);
    ctx.lineTo(peakX - capW * 0.4, base - peakH + capH * 0.72);
    ctx.lineTo(peakX + capW * 0.4, base - peakH + capH * 0.86);
    ctx.lineTo(peakX + capW, base - peakH + capH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTrees(ctx, parallaxX, w, h, time) {
  const baseY = h * 0.905;
  const period = 150;
  const offset = ((parallaxX % period) + period) % period;
  for (let i = -2; i < w / period + 2; i++) {
    const cx = i * period + period / 2 - offset;
    const seed = i * 2.31 + 0.9;
    const treeH = 50 + Math.abs(Math.sin(seed)) * 46;
    const treeW = 36 + Math.abs(Math.cos(seed * 1.37)) * 18;
    drawPineTree(ctx, cx, baseY, treeW, treeH);
  }
}

function drawPineTree(ctx, cx, baseY, w, h) {
  // 3-tier snowy pine
  const tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const y = baseY - (h * (t + 1)) / tiers;
    const tierW = (w * (1 - t / (tiers + 0.6))) * 0.72;
    const tierH = (h / tiers) * 1.35;
    const g = ctx.createLinearGradient(cx - tierW, y, cx + tierW, y + tierH);
    g.addColorStop(0, '#134a3a');
    g.addColorStop(0.5, '#1c6147');
    g.addColorStop(1, '#0d3326');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, y - tierH * 0.62);
    ctx.lineTo(cx - tierW / 2, y + tierH * 0.38);
    ctx.lineTo(cx + tierW / 2, y + tierH * 0.38);
    ctx.closePath();
    ctx.fill();
    // snow on tier top
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx, y - tierH * 0.62);
    ctx.lineTo(cx - tierW * 0.22, y - tierH * 0.2);
    ctx.lineTo(cx + tierW * 0.22, y - tierH * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  // trunk
  ctx.fillStyle = '#4a3528';
  ctx.fillRect(cx - 3, baseY - 5, 6, 7);
}

// ---------- tiles ----------
function drawTile(ctx, sx, sy, char, size, time) {
  if (char === '#') {
    // snow block — soft icy-blue body with white cap
    const g = ctx.createLinearGradient(sx, sy, sx, sy + size);
    g.addColorStop(0, '#f4f9ff');
    g.addColorStop(0.28, '#d7e6f7');
    g.addColorStop(1, '#a9c6e6');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, size, size);
    // fluffy white top cap
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, size, 11);
    ctx.beginPath();
    for (let x = 0; x < size; x += 8) {
      ctx.arc(sx + x + 4, sy + 11, 4.6, 0, Math.PI, true);
    }
    ctx.fill();
    // sparkle
    const tw = (time * 0.002 + (sx * 0.11 + sy * 0.07)) % 1;
    if (tw < 0.08) {
      ctx.globalAlpha = 1 - tw / 0.08;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + size * 0.66, sy + size * 0.4, 3, 3);
      ctx.globalAlpha = 1;
    }
  } else if (char === '~') {
    // ice block — glossy teal gradient + diagonal sheen
    const g = ctx.createLinearGradient(sx, sy, sx + size, sy + size);
    g.addColorStop(0, '#c4ecff');
    g.addColorStop(0.4, '#7fd3ff');
    g.addColorStop(0.75, '#4ba4e0');
    g.addColorStop(1, '#2f7fc0');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, size, size);
    // diagonal sheen band
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(sx + 7, sy);
    ctx.lineTo(sx + size - 5, sy + size);
    ctx.lineTo(sx + size - 1, sy + size);
    ctx.lineTo(sx + 11, sy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(sx + 4, sy + size * 0.55);
    ctx.lineTo(sx + size * 0.5, sy + size);
    ctx.lineTo(sx + size * 0.72, sy + size);
    ctx.lineTo(sx + size * 0.2, sy + size * 0.55);
    ctx.closePath();
    ctx.fill();
    // white top edge
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillRect(sx, sy, size, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(sx, sy + 5, size, 3);
    // moving glint
    const glint = (time * 0.0018 + (sx * 0.13 + sy * 0.07)) % 1;
    if (glint < 0.2) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = (1 - glint / 0.2) * 0.95;
      ctx.fillRect(sx + size * 0.6, sy + size * 0.25, 3.4, 3.4);
      ctx.globalAlpha = 1;
    }
  }
}

function drawSpike(ctx, sx, sy, size) {
  for (let i = 0; i < 3; i++) {
    const x = sx + (i + 0.5) * (size / 3);
    const y = sy + size;
    const w = size / 3;
    const h = size * 0.82;
    const g = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y - h);
    g.addColorStop(0, '#3f8fce');
    g.addColorStop(0.5, '#8fd0ff');
    g.addColorStop(1, '#e6f7ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.46, y);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w * 0.46, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y - h + 2.5, 2.6, 0, TAU);
    ctx.fill();
  }
}

function drawStar(ctx, cx, cy, size, time) {
  const pulse = 1 + Math.sin(time * 0.004 + cx * 0.05) * 0.2;
  const r1 = size * 0.46 * pulse, r2 = size * 0.2 * pulse;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(255,215,90,0.85)';
  ctx.shadowBlur = 16 * pulse;
  // 8-point star
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r1);
  g.addColorStop(0, '#fff9d6');
  g.addColorStop(0.55, '#ffd25e');
  g.addColorStop(1, '#f0a82e');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const angle = (i * Math.PI) / 8 - Math.PI / 2;
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFlag(ctx, x, groundY, time) {
  // pole
  ctx.strokeStyle = '#c9d4e8';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.lineTo(x, groundY - 84);
  ctx.stroke();
  // knob
  ctx.fillStyle = '#ffd25e';
  ctx.beginPath(); ctx.arc(x, groundY - 87, 5.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffb400';
  ctx.beginPath(); ctx.arc(x - 1.5, groundY - 88.5, 2, 0, TAU); ctx.fill();
  // base
  ctx.fillStyle = '#5b6b87';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 2.5, 12, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7b8ca9';
  ctx.beginPath();
  ctx.ellipse(x, groundY, 12, 4.4, 0, 0, TAU);
  ctx.fill();
  // waving pennant
  const wave = Math.sin(time * 0.006) * 7;
  const g = ctx.createLinearGradient(x, groundY - 84, x + 48, groundY - 56);
  g.addColorStop(0, '#ff8fab');
  g.addColorStop(1, '#e83a6d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, groundY - 84);
  ctx.quadraticCurveTo(x + 22, groundY - 74 + wave, x + 48, groundY - 66 + wave * 1.5);
  ctx.quadraticCurveTo(x + 28, groundY - 58 + wave, x, groundY - 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // tiny star on the flag
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 15, groundY - 69 + wave * 0.55, 3.4, 0, TAU);
  ctx.fill();
}

// ---------- characters ----------
function drawPenguin(ctx, x, groundY, flip, anim, squashed) {
  ctx.save();
  ctx.translate(x, groundY);
  if (flip) ctx.scale(-1, 1);
  const hop = squashed ? 0 : Math.max(0, Math.sin(anim * 0.022)) * 2.4;
  if (squashed) ctx.scale(1.3, 0.42);
  ctx.translate(0, -hop);
  // feet
  ctx.fillStyle = '#ff9f1a';
  ctx.beginPath(); ctx.ellipse(-7, -2.6, 7, 3, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, -2.6, 7, 3, 0, 0, TAU); ctx.fill();
  // body
  const g = ctx.createRadialGradient(0, -26, 4, 0, -22, 26);
  g.addColorStop(0, '#3c4f74');
  g.addColorStop(1, '#232f49');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, -21, 15, 20, 0, 0, TAU); ctx.fill();
  // wings
  ctx.fillStyle = '#2c3b5c';
  ctx.beginPath(); ctx.ellipse(-14, -22, 5, 9, 0.35, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -22, 5, 9, -0.35, 0, TAU); ctx.fill();
  // belly
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(0, -17.5, 10.5, 13.5, 0, 0, TAU); ctx.fill();
  // scarf
  ctx.fillStyle = '#e8485f';
  ctx.fillRect(-8, -33, 16, 4.4);
  ctx.beginPath();
  ctx.moveTo(-8, -31.4);
  ctx.lineTo(-17, -27 + Math.sin(anim * 0.02) * 1.4);
  ctx.lineTo(-15.5, -24);
  ctx.lineTo(-8, -29);
  ctx.closePath(); ctx.fill();
  // face
  ctx.fillStyle = '#232f49';
  ctx.beginPath(); ctx.arc(0, -31, 7.2, 0, TAU); ctx.fill();
  // eyes
  ctx.fillStyle = '#0b1220';
  ctx.beginPath(); ctx.arc(-2.7, -33, 1.8, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(2.7, -33, 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-2.7 - 0.55, -33.6, 0.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(2.7 - 0.55, -33.6, 0.6, 0, TAU); ctx.fill();
  // beak
  ctx.fillStyle = '#ff9f1a';
  ctx.beginPath();
  ctx.moveTo(-3, -28.6); ctx.lineTo(3, -28.6); ctx.lineTo(0, -23.6);
  ctx.closePath(); ctx.fill();
  // blush
  ctx.fillStyle = 'rgba(255,120,140,0.55)';
  ctx.beginPath(); ctx.ellipse(-5.6, -28.4, 2.4, 1.7, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5.6, -28.4, 2.4, 1.7, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- the chibi anime girl: white bob + big blue anime eyes ----------
function drawChibi(ctx, x, groundY, opts = {}) {
  const {
    dir = 1,
    frame = 0,
    pose = 'idle',
    alpha = 1,
    scale = 1.35,
  } = opts;

  ctx.save();
  ctx.translate(x, groundY);
  if (dir < 0) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // shadow
  const shadowGrad = ctx.createRadialGradient(0, 1.5, 1, 0, 1.5, 18);
  shadowGrad.addColorStop(0, 'rgba(6,12,28,0.42)');
  shadowGrad.addColorStop(1, 'rgba(6,12,28,0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 1.8, 19, 5.4, 0, 0, TAU);
  ctx.fill();

  const bob = pose === 'run'
    ? Math.abs(Math.sin(frame * 0.02)) * 2.6
    : pose === 'idle'
      ? Math.sin(frame * 0.0045) * 1.3
      : pose === 'jump' ? -1.8 : 0;

  ctx.translate(0, bob);

  const runT = Math.sin(frame * 0.02);
  const liftA = pose === 'run' ? Math.max(0, runT) * 5.2 : pose === 'jump' ? 3.6 : 0;
  const liftB = pose === 'run' ? Math.max(0, -runT) * 5.2 : pose === 'jump' ? 5.4 : 0;

  drawLeg(ctx, 4.3, liftB, '#3a4258');
  drawLeg(ctx, -4.3, liftA, '#2c3245');

  // body — puffy pink hoodie
  const hoodY = -24;
  const bodyG = ctx.createLinearGradient(0, hoodY, 0, hoodY + 15);
  bodyG.addColorStop(0, '#ff8fab');
  bodyG.addColorStop(1, '#e83a6d');
  ctx.fillStyle = bodyG;
  roundRect(ctx, -9, hoodY, 18, 15, 5.5);
  ctx.fill();
  // fur trim at hem
  ctx.fillStyle = '#fff5f8';
  roundRect(ctx, -9.5, hoodY + 11.5, 19, 4.6, 2.3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  roundRect(ctx, -9.5, hoodY + 11.5, 5, 4.6, 2.3);
  ctx.fill();
  roundRect(ctx, 4.5, hoodY + 11.5, 5, 4.6, 2.3);
  ctx.fill();
  // puffy buttons
  ctx.fillStyle = '#fff5f8';
  ctx.beginPath(); ctx.arc(-2.2, hoodY + 5.2, 1.9, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(2.3, hoodY + 5.2, 1.9, 0, TAU); ctx.fill();

  // scarf — flowing tail behind
  const scarfSway = Math.sin(frame * 0.0055 + 1) * 2.4 + (pose === 'run' ? -2 : 0);
  ctx.fillStyle = '#e8485f';
  roundRect(ctx, -8.5, hoodY - 2.2, 17, 4, 2); ctx.fill();
  ctx.save();
  ctx.translate(-8.5, hoodY + 0.2);
  ctx.rotate(Math.sin(frame * 0.0052 + 2) * 0.22);
  ctx.fillStyle = '#ffacc2';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-10, 2.4 + scarfSway, -17, 1.5 + scarfSway);
  ctx.lineTo(-17, 5.4 + scarfSway);
  ctx.quadraticCurveTo(-9, 6.4 + scarfSway, 0, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // arms
  const armSwing = pose === 'run' ? Math.sin(frame * 0.02) * 0.75 : 0;
  ctx.strokeStyle = '#ff7d9c';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5.5, hoodY + 3.4);
  ctx.lineTo(10.5 + Math.sin(-armSwing) * 2.2, hoodY + 9 + Math.cos(armSwing) * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5.5, hoodY + 3.4);
  ctx.lineTo(-10.5 - Math.sin(armSwing) * 2.2, hoodY + 9 + Math.cos(armSwing) * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff5f8';
  ctx.beginPath(); ctx.arc(10.5 + Math.sin(-armSwing) * 2.2, hoodY + 9 + Math.cos(armSwing) * 2 + 1.8, 2.9, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-10.5 - Math.sin(armSwing) * 2.2, hoodY + 9 + Math.cos(armSwing) * 2 + 1.8, 2.9, 0, TAU); ctx.fill();

  // head
  const headY = -34;
  ctx.fillStyle = '#f0f4ff';
  ctx.beginPath(); ctx.ellipse(0, headY, 15.5, 13.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffe9dc';
  ctx.beginPath(); ctx.ellipse(0, headY + 1.6, 12.4, 11, 0, 0, TAU); ctx.fill();

  // fringe — white sweep over forehead
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath();
  ctx.ellipse(0, headY - 5.8, 12.8, 6.4, 0, Math.PI, TAU, false);
  ctx.fill();
  ctx.beginPath(); ctx.arc(-11.6, headY - 1.6, 4.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(11.6, headY - 1.6, 4.6, 0, TAU); ctx.fill();

  // big anime blue eyes
  const eyeSpread = 5.1, eyeH = 6.6, eyeW = 3.7;
  for (const side of [-1, 1]) {
    const ex = side * eyeSpread;
    const ey = headY + 1.9;
    ctx.fillStyle = '#1c2942';
    ctx.beginPath(); ctx.ellipse(ex, ey, eyeW + 0.9, eyeH / 2 + 1.3, 0, 0, TAU); ctx.fill();
    const ig = ctx.createLinearGradient(ex, ey - eyeH / 2, ex, ey + eyeH / 2);
    ig.addColorStop(0, '#8be0ff');
    ig.addColorStop(0.42, '#3b82f6');
    ig.addColorStop(1, '#1d3a8f');
    ctx.fillStyle = ig;
    ctx.beginPath(); ctx.ellipse(ex, ey + 0.3, eyeW, eyeH / 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ex - 1, ey - 2.3, 1.25, 1.95, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 1, ey + 1.8, 0.75, 0, TAU); ctx.fill();
  }

  // blush
  ctx.fillStyle = 'rgba(255,140,160,0.55)';
  ctx.beginPath(); ctx.ellipse(-6.9, headY + 6.1, 2.5, 1.65, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6.9, headY + 6.1, 2.5, 1.65, 0, 0, TAU); ctx.fill();

  // nose + mouth
  ctx.fillStyle = '#f4a988';
  ctx.beginPath(); ctx.arc(0, headY + 5.6, 0.95, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c86b5c';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, headY + 7, 1.9, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();

  // side strands
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.moveTo(-12.4, headY - 6.2);
  ctx.quadraticCurveTo(-15, headY + 8.6, -12, headY + 14.4);
  ctx.lineTo(-8.6, headY + 13.2);
  ctx.quadraticCurveTo(-10, headY + 3, -11, headY - 4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12.4, headY - 6.2);
  ctx.quadraticCurveTo(15, headY + 8.6, 12, headY + 14.4);
  ctx.lineTo(8.6, headY + 13.2);
  ctx.quadraticCurveTo(10, headY + 3, 11, headY - 4);
  ctx.closePath(); ctx.fill();

  // bow on the side
  ctx.save();
  ctx.translate(11.6, headY - 8.6);
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.arc(-3.6, -1.6, 3.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(3.6, -1.6, 3.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2.4, 0.8); ctx.lineTo(0.4, 4.4); ctx.lineTo(-2.8, 4.6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2.4, 0.8); ctx.lineTo(-0.4, 4.4); ctx.lineTo(2.8, 4.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8485f';
  ctx.beginPath(); ctx.arc(0, 0.4, 1.9, 0, TAU); ctx.fill();
  ctx.restore();

  // winter hood behind hair — chunky white puff at top
  ctx.fillStyle = '#f6f1ff';
  ctx.beginPath();
  ctx.ellipse(0, headY - 9.4, 11.5, 6.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, headY - 13.2, 3.4, 0, TAU); ctx.fill();

  ctx.restore();
}

function drawLeg(ctx, halfWidth, lift, color) {
  const hipY = -10.6;
  const footY = -1 - lift;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(halfWidth, hipY);
  ctx.lineTo(halfWidth + (lift > 0 ? 0.8 : 0), footY - 3.2);
  ctx.stroke();
  // boot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(halfWidth + 0.6, footY - 1.6, 5.2, 3.8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffd0da';
  ctx.beginPath();
  ctx.ellipse(halfWidth + 0.6, footY - 2.9, 5.2, 2, 0, 0, TAU);
  ctx.fill();
}

// ---------- snow flakes ----------
function makeSnowFlakes(n, w, h) {
  const flakes = [];
  for (let i = 0; i < n; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.7,
      vy: 20 + Math.random() * 58,
      vx: -8 + Math.random() * 16,
      phase: Math.random() * TAU,
      depth: 0.35 + Math.random() * 0.65,
    });
  }
  return flakes;
}

function drawSnowFlakes(ctx, flakes, w, h, dt, time) {
  for (const f of flakes) {
    f.y += f.vy * dt;
    f.x += (f.vx + Math.sin(time * 0.0022 + f.phase) * 14) * dt;
    if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
    if (f.x < -6) f.x = w + 6;
    if (f.x > w + 6) f.x = -6;
    ctx.globalAlpha = f.depth * 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- particles ----------
function makeBurst(x, y, color, n = 10, power = 120) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * TAU;
    const v = power * (0.4 + Math.random() * 1.2);
    parts.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 60,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.8,
      size: 2 + Math.random() * 3.4,
      color,
      grav: 320,
    });
  }
  return parts;
}

function updateParticles(parts, dt) {
  for (const p of parts) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.grav * dt;
  }
  return parts.filter((p) => p.life > 0);
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

global.GD = global.GD || {};
const pixel = global.GD && global.GD.pixel;

function pTile(ctx, sx, sy, char, size) { if (pixel) pixel.drawTilePixel(ctx, sx, sy, char, size); else drawTile(ctx, sx, sy, char, size); }
function pSpike(ctx, sx, sy, size) { if (pixel) pixel.drawSpikePixel(ctx, sx, sy, size); else drawSpike(ctx, sx, sy, size); }
function pStar(ctx, cx, cy, size, time) { if (pixel) pixel.drawStarPixel(ctx, cx, cy, size, time); else drawStar(ctx, cx, cy, size, time); }
function pFlag(ctx, x, groundY, time) { if (pixel) pixel.drawFlagPixel(ctx, x, groundY, time); else drawFlag(ctx, x, groundY, time); }
function pPenguin(ctx, x, groundY, flip, anim, squashed) { if (pixel) pixel.drawPenguinPixel(ctx, x, groundY, flip, anim, squashed); else drawPenguin(ctx, x, groundY, flip, anim, squashed); }
function pChibi(ctx, x, groundY, opts) { if (pixel) pixel.drawChibiPixel(ctx, x, groundY, opts); else drawChibi(ctx, x, groundY, opts); }

global.GD.sprites = { drawBackground, drawTile: pTile, drawSpike: pSpike, drawStar: pStar, drawFlag: pFlag, drawPenguin: pPenguin, drawChibi: pChibi, makeSnowFlakes, drawSnowFlakes, makeBurst, updateParticles, drawParticles };
})(typeof window !== 'undefined' ? window : globalThis);
