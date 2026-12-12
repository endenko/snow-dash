// Chibi Snow Dash — main game (plain scripts, works via file:// and http://)
(function () {
  'use strict';
  const GD = window.GD = window.GD || {};
  const utils = GD.utils, level = GD.level, sprites = GD.sprites, audio = GD.audio;

  // ---------- config ----------
  const W = 960, H = 540;
  const WORLD_W = level.cols * GD.TILE;
  const WORLD_H = level.rows * GD.TILE;

  const CONFIG = {
    gravity: 2400,
    maxFall: 1150,
    jumpVel: -900,
    jumpCut: 0.45,
    runAccel: 2900,
    airAccel: 1800,
    snowFriction: 2200,
    iceFriction: 175,
    maxRun: 345,
    playerW: 32,
    playerH: 46,
    lives: 3,
    invulnTime: 1.6,
    coyoteTime: 0.09,
    jumpBuffer: 0.12,
    starScore: 100,
    stompScore: 50,
  };

  // ---------- state ----------
  let canvas, ctx;
  let mode = 'title';
  let player;
  let camX = 0;
  let time = 0;
  let elapsed = 0;
  let hearts = CONFIG.lives;
  let score = 0;
  let stars;
  let penguins;
  let spikes;
  let flagX;
  let particles = [];
  let flakes = [];
  let keys = { left: false, right: false, jump: false };
  let jumpPressed = false;
  let shake = 0;
  let lastTs = 0;
  let won = false;
  let muted = false;

  const TILE = GD.TILE, COLS = GD.COLS, ROWS = GD.ROWS;

  const starPositions = level.stars.map(([col, row]) => ({
    id: `${col},${row}`,
    x: (col + 0.5) * TILE,
    y: (row + 0.5) * TILE,
    taken: false,
  }));

  function solidColRow(col, row) {
    if (row < 0) return false;
    if (col < 0 || col >= COLS) return true;
    if (row >= ROWS) return false;
    return utils.isSolidChar(level.tiles[row][col]);
  }

  function spikesInLevel() {
    const list = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (level.tiles[r][c] === '^') {
          list.push({ x: c * TILE + 4, y: r * TILE + TILE * 0.35, w: TILE - 8, h: TILE * 0.65 });
        }
      }
    }
    return list;
  }

  function spawnPlayer() {
    let hx = 3, hy = 10;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        if (level.tiles[r][c] === 'H') { hx = c; hy = r; }
    return {
      x: (hx + 0.5) * TILE - CONFIG.playerW / 2,
      y: hy * TILE + TILE - CONFIG.playerH,
      w: CONFIG.playerW,
      h: CONFIG.playerH,
      vx: 0,
      vy: 0,
      dir: 1,
      grounded: false,
      onIce: false,
      coyote: 0,
      jumpBuffer: 0,
      invuln: 0,
      anim: 0,
      dead: false,
    };
  }

  function initStars() { return starPositions.map((s) => ({ ...s, taken: false })); }

  function initPenguins() {
    return level.penguins.map((p) => {
      const groundY = p.groundRow * TILE;
      return {
        minX: p.colStart * TILE,
        maxX: (p.colEnd + 1) * TILE - 34,
        x: p.colStart * TILE,
        groundY,
        dir: 1,
        w: 32,
        h: 40,
        anim: Math.random() * 1000,
        squashed: false,
        squashTimer: 0,
      };
    });
  }

  function initFlagX() {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        if (level.tiles[r][c] === 'F') flagX = (c + 0.5) * TILE;
  }

  function resetGame() {
    player = spawnPlayer();
    camX = 0;
    hearts = CONFIG.lives;
    score = 0;
    stars = initStars();
    penguins = initPenguins();
    spikes = spikesInLevel();
    elapsed = 0;
    time = 0;
    particles = [];
    shake = 0;
    won = false;
    mode = 'playing';
    initFlagX();
  }

  function respawn() {
    const start = spawnPlayer();
    start.invuln = CONFIG.invulnTime;
    player = start;
    camX = 0;
    particles.push(...sprites.makeBurst(player.x + player.w / 2, player.y + player.h / 2, '#ffffff', 8, 90));
  }

  function loseLife(reason) {
    if (player && player.invuln > 0 && reason !== 'pit') return;
    hearts--;
    audio.sfx.hurt();
    shake = 0.35;
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff6b8a', 14, 170);
    if (hearts <= 0) {
      mode = 'gameover';
      audio.sfx.gameOver();
      const taken = stars.filter((s) => s.taken).length;
      setText('go-score', score);
      setText('go-time', utils.timeDisplay(elapsed));
      setText('go-stars', `${taken}/${stars.length}`);
      document.getElementById('overlay-gameover').classList.add('show');
      return;
    }
    respawn();
    toast(reason === 'spike' ? 'Ouch! Trượt chân trên băng…' : reason === 'pit' ? 'Rơi xuống hố tuyết!' : 'Mệt rãnh…');
  }

  function spawnParticles(x, y, color, n, power) {
    particles.push(...sprites.makeBurst(x, y, color, n, power));
  }

  function updateHud() {
    const heartEls = document.querySelectorAll('#hud-hearts span');
    heartEls.forEach((el, i) => el.classList.toggle('dim', i >= hearts));
    setText('hud-score', score);
    setText('hud-time', utils.timeDisplay(elapsed));
  }

  function updateHudStars() {
    const taken = stars.filter((s) => s.taken).length;
    setText('hud-stars', `${taken}/${stars.length}`);
  }

  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  // ---------- input ----------
  function bindInput() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = true;
      if (k === 'arrowright' || k === 'd') keys.right = true;
      if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') {
        if (mode === 'title' || mode === 'won' || mode === 'gameover') {
          e.preventDefault();
          startGame();
        } else {
          keys.jump = true;
          jumpPressed = true;
          e.preventDefault();
        }
      }
      if (k === 'p' || k === 'escape') {
        if (mode === 'playing') pause();
        else if (mode === 'paused') resume();
      }
      if (k === 'm') toggleMute();
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      if (k === 'arrowright' || k === 'd') keys.right = false;
      if (k === ' ' || k === 'arrowup' || k === 'w') {
        keys.jump = false;
        if (player && player.vy < -250) player.vy *= CONFIG.jumpCut;
      }
    });

    const setupBtn = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      const on = (e) => {
        e.preventDefault();
        keys[key] = true;
        if (key === 'jump') jumpPressed = true;
      };
      const off = (e) => {
        e.preventDefault();
        keys[key] = false;
        if (key === 'jump' && player && player.vy < -250) player.vy *= CONFIG.jumpCut;
      };
      el.addEventListener('pointerdown', on);
      el.addEventListener('pointerup', off);
      el.addEventListener('pointerleave', off);
      el.addEventListener('pointercancel', off);
    };
    setupBtn('btn-left', 'left');
    setupBtn('btn-right', 'right');
    setupBtn('btn-jump', 'jump');
  }

  function toggleMute() {
    muted = !muted;
    audio.setMuted(muted);
    setText('btn-mute', muted ? '🔇 Mute' : '🔊 Sound');
  }

  // ---------- physics ----------
  function currentTileUnderFeet() {
    const footRow = Math.floor((player.y + player.h) / TILE);
    const footCol = Math.floor((player.x + player.w / 2) / TILE);
    if (footRow >= ROWS) return null;
    if (footRow < 0) return null;
    return level.tiles[footRow]?.[footCol] ?? null;
  }

  function physics(dt) {
    const axis = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (axis !== 0) {
      player.dir = axis;
      const accelRate = player.grounded ? CONFIG.runAccel : CONFIG.airAccel;
      player.vx = utils.accel(player.vx, axis * CONFIG.maxRun, accelRate, dt);
    } else {
      const friction = player.onIce ? CONFIG.iceFriction : CONFIG.snowFriction;
      player.vx = utils.accel(player.vx, 0, friction, dt);
    }

    // jump
    const canJump = player.grounded || player.coyote > 0;
    if (jumpPressed) {
      player.jumpBuffer = CONFIG.jumpBuffer;
      jumpPressed = false;
    }
    if (player.jumpBuffer > 0 && canJump) {
      player.vy = CONFIG.jumpVel;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
      audio.sfx.jump();
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 5, 60);
    }

    // gravity
    player.vy = Math.min(player.vy + CONFIG.gravity * dt, CONFIG.maxFall);

    // ---- X move ----
    player.x += player.vx * dt;
    if (player.x < 0) { player.x = 0; player.vx = 0; }
    const px1 = player.x + player.w;
    const px0 = player.x;
    const rowsTop = Math.floor(player.y / TILE);
    const rowsBot = Math.floor((player.y + player.h - 1) / TILE);
    for (let r = rowsTop; r <= rowsBot; r++) {
      if (player.vx > 0) {
        const colNow = Math.floor(px1 / TILE);
        if (solidColRow(colNow, r)) {
          player.x = colNow * TILE - player.w - 0.01;
          player.vx = 0;
          break;
        }
      } else if (player.vx < 0) {
        const colNow = Math.floor(px0 / TILE);
        if (solidColRow(colNow, r)) {
          player.x = (colNow + 1) * TILE + 0.01;
          player.vx = 0;
          break;
        }
      }
    }

    // ---- Y move ----
    player.y += player.vy * dt;
    player.grounded = false;
    const colsL = Math.floor(player.x / TILE);
    const colsR = Math.floor((player.x + player.w - 1) / TILE);
    for (let c = colsL; c <= colsR; c++) {
      if (player.vy > 0) {
        const row = Math.floor((player.y + player.h) / TILE);
        if (solidColRow(c, row)) {
          player.y = row * TILE - player.h - 0.01;
          if (player.vy > 520) {
            audio.sfx.land();
            spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 6, 70);
          }
          player.vy = 0;
          player.grounded = true;
          break;
        }
      } else if (player.vy < 0) {
        const row = Math.floor(player.y / TILE);
        if (solidColRow(c, row)) {
          player.y = (row + 1) * TILE + 0.01;
          player.vy = 0;
          break;
        }
      }
    }

    const under = currentTileUnderFeet();
    player.onIce = under === '~';
    if (player.grounded) player.coyote = CONFIG.coyoteTime;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (player.jumpBuffer > 0) player.jumpBuffer -= dt;
    if (player.invuln > 0) player.invuln -= dt;

    player.anim += dt * (player.grounded && Math.abs(player.vx) > 30 ? 1.6 : 1) * 60;

    const target = utils.clamp(player.x + player.w / 2 - W / 2, 0, WORLD_W - W);
    camX += (target - camX) * Math.min(1, dt * 8);
  }

  // ---------- update ----------
  function update(dt) {
    time += dt;
    particles = sprites.updateParticles(particles, dt);

    if (mode !== 'playing') return;
    elapsed += dt;

    physics(dt);

    // spikes
    for (const s of spikes) {
      if (player.invuln <= 0 && utils.aabb(player.x, player.y, player.w, player.h, s.x, s.y, s.w, s.h)) {
        loseLife('spike');
        return;
      }
    }

    // pit
    if (player.y > WORLD_H + 40) {
      loseLife('pit');
      return;
    }

    // stars
    for (const s of stars) {
      if (s.taken) continue;
      const r = 12;
      if (utils.aabb(player.x, player.y, player.w, player.h, s.x - r, s.y - r, r * 2, r * 2)) {
        s.taken = true;
        score += CONFIG.starScore;
        audio.sfx.coin();
        spawnParticles(s.x, s.y, '#ffd25e', 12, 130);
        updateHudStars();
      }
    }

    // penguins
    for (const p of penguins) {
      if (p.squashTimer > 0) {
        p.squashTimer -= dt;
        continue;
      }
      p.anim += dt * 60;
      p.x += p.dir * 85 * dt;
      if (p.x <= p.minX) { p.x = p.minX; p.dir = 1; }
      if (p.x >= p.maxX) { p.x = p.maxX; p.dir = -1; }

      const px = p.x, py = p.groundY - p.h;
      if (player.invuln <= 0 && utils.aabb(player.x, player.y, player.w, player.h, px, py, p.w, p.h)) {
        const stomped = player.y + player.h < py + p.h / 2 + 6;
        if (stomped) {
          p.squashTimer = 0.9;
          score += CONFIG.stompScore;
          audio.sfx.stomp();
          spawnParticles(px + p.w / 2, py + p.h / 2, '#ffffff', 10, 120);
          player.vy = -720;
          player.grounded = false;
        } else {
          loseLife('penguin');
          return;
        }
      }
    }

    // flag
    const flagTrigger = { x: flagX - 26, y: 12 * TILE - 92, w: 52, h: 92 };
    if (!won && utils.aabb(player.x, player.y, player.w, player.h, flagTrigger.x, flagTrigger.y, flagTrigger.w, flagTrigger.h)) {
      won = true;
      mode = 'won';
      const bonus = hearts * 250;
      score += bonus;
      audio.sfx.win();
      spawnParticles(flagX, 12 * TILE - 90, '#ffd25e', 26, 220);
      showWinOverlay(bonus);
      return;
    }

    updateHud();
  }

  // ---------- render ----------
  function render() {
    if (!canvas) return;
    ctx.save();
    if (shake > 0) {
      shake -= 0.016;
      ctx.translate((Math.random() - 0.5) * shake * 26, (Math.random() - 0.5) * shake * 26);
    }

    sprites.drawBackground(ctx, camX, W, H, time, skyStars());

    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    const firstCol = Math.max(0, Math.floor(camX / TILE) - 1);
    const lastCol = Math.min(COLS - 1, Math.floor((camX + W) / TILE) + 1);
    for (let r = 0; r < ROWS; r++) {
      for (let c = firstCol; c <= lastCol; c++) {
        const ch = level.tiles[r][c];
        if (ch === '#' || ch === '~') sprites.drawTile(ctx, c * TILE, r * TILE, ch, TILE, time);
        else if (ch === '^') sprites.drawSpike(ctx, c * TILE, r * TILE, TILE);
      }
    }

    const flagTile = (() => {
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
          if (level.tiles[r][c] === 'F') return { r, c };
      return null;
    })();
    if (flagTile) {
      sprites.drawFlag(ctx, (flagTile.c + 0.5) * TILE, 12 * TILE, time);
    }

    for (const s of stars) {
      if (s.taken) continue;
      sprites.drawStar(ctx, s.x, s.y, TILE * 0.82, time);
    }

    for (const p of penguins) {
      const squashed = p.squashTimer > 0;
      sprites.drawPenguin(ctx, p.x + p.w / 2, p.groundY, p.dir < 0, p.anim, squashed);
    }

    if (player && mode !== 'won') {
      const blink = player.invuln > 0 && Math.floor(player.invuln * 12) % 2 === 0;
      const pose = player.dead
        ? 'fall'
        : (!player.grounded
          ? (player.vy < -60 ? 'jump' : 'fall')
          : (Math.abs(player.vx) > 30 ? 'run' : 'idle'));
      sprites.drawChibi(ctx, player.x + player.w / 2, player.y + player.h, {
        dir: player.dir,
        frame: player.anim,
        pose,
        alpha: blink ? 0.35 : 1,
        scale: 1.3,
      });
    }

    sprites.drawParticles(ctx, particles);

    ctx.restore();

    sprites.drawSnowFlakes(ctx, flakes, W, H, 0.016, time);

    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4,10,26,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  // decorative sky stars
  const _skyStars = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.7,
    phase: Math.random() * 6.28,
  }));
  function skyStars() { return _skyStars; }

  // ---------- overlays ----------
  function showWinOverlay(bonus) {
    const taken = stars.filter((s) => s.taken).length;
    setText('win-time', utils.timeDisplay(elapsed));
    setText('win-stars', `${taken}/${stars.length}`);
    setText('win-score', `${score}`);
    setText('win-bonus', `+${bonus} điểm bonus`);
    document.getElementById('overlay-win').classList.add('show');
  }

  function hideOverlays() {
    document.querySelectorAll('.overlay').forEach((o) => o.classList.remove('show'));
  }

  function startGame() {
    audio.ensureAudio();
    resetGame();
    document.body.classList.add('in-game');
    hideOverlays();
    updateHud();
    updateHudStars();
  }

  function pause() {
    if (mode !== 'playing') return;
    mode = 'paused';
    document.getElementById('overlay-pause').classList.add('show');
  }

  function resume() {
    if (mode !== 'paused') return;
    mode = 'playing';
    document.getElementById('overlay-pause').classList.remove('show');
  }

  // ---------- bootstrap ----------
  function setupCanvas() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    canvas.width = W;
    canvas.height = H;
  }

  function initUI() {
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-pause').addEventListener('click', () => {
      if (mode === 'playing') pause();
      else if (mode === 'paused') resume();
    });
    document.getElementById('btn-resume').addEventListener('click', resume);
    document.getElementById('btn-restart-p').addEventListener('click', () => { hideOverlays(); startGame(); });
    document.getElementById('btn-retry').addEventListener('click', () => { hideOverlays(); startGame(); });
    document.getElementById('btn-replay').addEventListener('click', () => { hideOverlays(); startGame(); });
    document.getElementById('btn-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-how').addEventListener('click', () => {
      document.getElementById('help').classList.toggle('show');
    });
    document.getElementById('help').addEventListener('click', (e) => {
      if (e.target.id === 'help') e.target.classList.remove('show');
    });

    if (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) {
      document.body.classList.add('touch');
    }

    resetGame();
    mode = 'title';
    document.getElementById('overlay-title').classList.add('show');
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.033);
    lastTs = ts;

    if (mode === 'title' || mode === 'won' || mode === 'gameover' || mode === 'paused') {
      time += dt;
      particles = sprites.updateParticles(particles, dt);
      render();
      requestAnimationFrame(loop);
      return;
    }

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function init() {
    setupCanvas();
    flakes = sprites.makeSnowFlakes(90, W, H);
    bindInput();
    initUI();
    updateHud();
    updateHudStars();
    requestAnimationFrame(loop);
  }

  // expose read-only debug state (used by tests/tooling)
  GD._debug = function () {
    return {
      mode, camX, hearts, score, starsTaken: stars ? stars.filter((s) => s.taken).length : 0,
      player: player ? { x: player.x, y: player.y, w: player.w, h: player.h, vx: player.vx, vy: player.vy, dir: player.dir, grounded: player.grounded } : null,
      penguins: penguins ? penguins.map((p) => ({ x: p.x, y: p.groundY - p.h, w: p.w, h: p.h, squashed: p.squashTimer > 0 })) : [],
    };
  };

  init();
})();
