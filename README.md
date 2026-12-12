# ❄ Chibi Snow Dash

> Minigame platformer kiểu Mario — nhân vật **gái chibi tóc trắng, mắt xanh** trên băng tuyết.

![CI](https://github.com/YOUR-USER/chibi-snow-dash/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

## ✨ Tính năng
- 🧊 **Platformer** chạy sang phải: chạy, nhảy (nhảy dài/ngắn), coyote time, jump buffer
- 👤 Nhân vật **Chibi anime** vẽ thủ công bằng Canvas — tóc trắng, mắt xanh big anime, mũ trùm, khăn quàng ấm, boot trắng
- 🐧 Penguin patrol — nhảy đè để ăn điểm, bên cạnh sẽ mất 1 tim
- ⭐ 10 sao trong level (100 điểm), gai nhí, băng trơn (trượt, dễ trượt), hố tuyết
- ❤️ 3 tim, game over khi thua hết ❤️
- 🎉 Flag đích + confetti + điểm bonus theo tim còn lại
- ❄️ Hiệu ứng tuyết rơi + vignette + splash art (AI-generated)
- 🎹 Desktop: phím ←/→/A/D chạy, Space nhảy, P/Esc tạm dừng, M tắt tiếng
- 📱 Touch: nút trái/phải/nhảy, responsive, DPR-aware
- 🧪 15 unit test (node:test) — utils + tính toàn level + vật lý helper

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
├── index.html              # Entry & layout
├── css/styles.css          # Theme, overlay, HUD, touch controls
├── js/utils.js             # Helper thuần (clamp, aabb, accel…)
├── js/level.js             # Level data + helper
├── js/sprites.js           # Chibi, penguin, tiles, background, flakes
├── js/audio.js             # WebAudio synth (jump/coin/win/gameover…)
├── js/game.js              # Game loop, physics, collision, render
├── tests/utils.test.js     # 7 test utils
├── tests/level.test.js     # 8 test level (tự kiểm tra H/F/spikes/penguin…)
├── images/splash.jpg       # AI-generated splash art
├── package.json
└── .github/workflows/      # CI (test) + deploy (Pages)
```

## 🛠️ Công nghệ
Vanilla JS (ES Modules) • Canvas • WebAudio • 0 dependency

## 📄 License
MIT
