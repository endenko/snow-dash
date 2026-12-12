# ❄ Chibi Snow Dash

> Minigame platformer kiểu Mario — nhân vật **gái chibi tóc trắng, mắt xanh** trên băng tuyết.

![CI](https://github.com/YOUR-USER/chibi-snow-dash/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

## ✨ Tính năng
- 🧊 **Platformer** chạy sang phải: chạy, nhảy (nhảy dài/ngắn), coyote time, jump buffer
- 👤 Nhân vật **Chibi anime** vẽ thủ công bằng Canvas pixel-art — tóc trắng, mắt xanh big anime, mũ trùm, khăn quàng ấm, boot tím; sprite low-res (30×48px) scale nearest-neighbor — phong cách pixel art hand-authored (giống pipeline pixel-art open-source)
- 🐧 Penguin patrol (pixel-art) — nhảy đè để ăn điểm (50), bên cạnh sẽ mất 1 tim
- ⭐ 10 sao trong level (100 điểm), gai nhí, băng trơn (trượt, dễ trượt), hố tuyết (120px — nhảy qua)
- ❤️ 3 tim, game over khi thua hết ❤️
- 🎉 Flag đích + confetti + điểm bonus theo tim còn lại
- ❄️ Hiệu ứng tuyết rơi + vignette + nền parallax (núi tuyết, rừng thông, aurora, mặt trăng)
- 🎹 Desktop: phím ←/→/A/D chạy, Space nhảy, P/Esc tạm dừng, M tắt tiếng
- 📱 Touch: nút trái/phải/nhảy, responsive, DPR-aware
- 🧪 15 unit test (node:test) — utils + level

## 🎮 Chơi ngay
```bash
open index.html          # hoặc
python3 -m http.server 8080
```

→ click **Bắt đầu chạy**, chạy tới cờ 🚩, nhặt sao ⭐, đè penguin 🐧, tránh gai `^`

## 🧪 Test
```bash
npm test    # node --test tests/
```

## 📁 Cấu trúc
```
chibi-snow-dash/
├── index.html            # Entry & layout
├── css/styles.css        # Theme, overlay, HUD, touch controls
├── js/utils.js           # Helper thuần (clamp, aabb, accel…)
├── js/level.js           # Level data (100×14 tiles) — H/F/stars/spikes/penguins
├── js/pixel.js           # Pixel-art sprites (girl, penguin, tiles, stars, flag) — hand-authored
├── js/sprites.js         # Background parallax, snow flakes, particles
├── js/audio.js           # WebAudio synth (jump/coin/win/gameover…)
├── js/game.js            # Game loop, physics, collision, render
├── tests/utils.test.js   # 7 test utils
├── tests/level.test.js   # 8 test level (tự kiểm tra H/F/spikes/penguin…)
├── package.json
└── .github/workflows/    # CI (test) + deploy (Pages)
```

## 🛠️ Công nghệ
Vanilla JS (plain IIFE scripts, `window.GD`) • Canvas 2D • WebAudio • 0 dependency

## 📄 License
MIT
