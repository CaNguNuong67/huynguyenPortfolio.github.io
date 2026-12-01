/* ==========================================================================
   YoRHa Boredom Relief Arcade
   1) Flappy Pod (Flappy Bird) + YoRHa Runner (Chrome Dino)
   2) Pascal's Valley (Stardew-Style Farming & Global Trade Sim)
   3) CS2 Case Gacha Opening System (Authentic Roulette + Inventory Vault)
   ========================================================================== */

(function () {
  /* ========================================================================
     ARCADE TAB SWITCHING
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.arcade-tab-btn');
    const panes = document.querySelectorAll('.arcade-pane');

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        window.YoRHaAudio?.tick();
        const target = btn.dataset.game;
        tabBtns.forEach((b) => b.classList.remove('active'));
        panes.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`game-pane-${target}`)?.classList.add('active');
      });
    });

    initRunnerArcade();
    initFarmingSim();
    initCS2Gacha();
  });

  /* ========================================================================
     GAME 1: FLAPPY POD & YoRHa DINO RUNNER
     ======================================================================== */
  function initRunnerArcade() {
    const canvas = document.getElementById('arcade-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    let mode = 'flappy'; // 'flappy' | 'dino'
    let state = 'ready'; // 'ready' | 'playing' | 'gameover'
    let score = 0;
    let bestFlappy = Number(localStorage.getItem('huy_best_flappy') || 0);
    let bestDino = Number(localStorage.getItem('huy_best_dino') || 0);
    let frame = 0;

    // Flappy Pod State
    let pod = { x: 180, y: H / 2, vy: 0, r: 15 };
    let pipes = [];
    let particles = [];

    // Dino Runner State
    const GROUND_Y = H - 56;
    let runner = { x: 110, y: GROUND_Y - 46, vy: 0, w: 32, h: 46, ducking: false, onGround: true };
    let obstacles = [];
    let dinoSpeed = 5.4;

    const scoreEl = document.getElementById('arcade-score');
    const bestEl = document.getElementById('arcade-best');
    const modeLabelEl = document.getElementById('runner-mode-label');

    function getBest() {
      return mode === 'flappy' ? bestFlappy : bestDino;
    }

    function updateBest(val) {
      if (mode === 'flappy' && val > bestFlappy) {
        bestFlappy = val;
        localStorage.setItem('huy_best_flappy', String(bestFlappy));
      } else if (mode === 'dino' && val > bestDino) {
        bestDino = val;
        localStorage.setItem('huy_best_dino', String(bestDino));
      }
      if (bestEl) bestEl.textContent = String(getBest());
    }

    function resetGame(autoStart = false) {
      score = 0;
      frame = 0;
      state = autoStart ? 'playing' : 'ready';
      pod = { x: 180, y: H / 2 - 10, vy: 0, r: 15 };
      pipes = [];
      particles = [];
      runner = { x: 110, y: GROUND_Y - 46, vy: 0, w: 32, h: 46, ducking: false, onGround: true };
      obstacles = [];
      dinoSpeed = 5.4;
      if (scoreEl) scoreEl.textContent = '0';
      if (bestEl) bestEl.textContent = String(getBest());
    }

    function triggerAction() {
      if (state === 'ready') {
        resetGame(true);
      } else if (state === 'gameover') {
        resetGame(true);
      }

      if (mode === 'flappy') {
        pod.vy = -6.6;
        window.YoRHaAudio?.jump();
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: pod.x - 10,
            y: pod.y + 6,
            vx: -2 - Math.random() * 2,
            vy: 1 + Math.random() * 2.5,
            life: 20
          });
        }
      } else if (mode === 'dino' && runner.onGround) {
        runner.vy = -12.6;
        runner.onGround = false;
        window.YoRHaAudio?.jump();
      }
    }

    // Mode buttons
    const flappyBtn = document.getElementById('mode-flappy-btn');
    const dinoBtn = document.getElementById('mode-dino-btn');
    flappyBtn?.addEventListener('click', () => {
      mode = 'flappy';
      flappyBtn.classList.add('primary');
      dinoBtn?.classList.remove('primary');
      if (modeLabelEl) modeLabelEl.textContent = 'MODE: FLAPPY POD';
      window.YoRHaAudio?.tick();
      resetGame(false);
    });
    dinoBtn?.addEventListener('click', () => {
      mode = 'dino';
      dinoBtn.classList.add('primary');
      flappyBtn?.classList.remove('primary');
      if (modeLabelEl) modeLabelEl.textContent = 'MODE: YoRHa DINO RUNNER';
      window.YoRHaAudio?.tick();
      resetGame(false);
    });

    document.getElementById('arcade-start-btn')?.addEventListener('click', () => {
      window.YoRHaAudio?.confirm();
      resetGame(true);
    });

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      triggerAction();
    });

    window.addEventListener('keydown', (e) => {
      const arcadeActive = document.getElementById('arcade')?.classList.contains('active');
      const onTitle = document.body.classList.contains('on-title-screen');
      const paneActive = document.getElementById('game-pane-runner')?.classList.contains('active');
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (!arcadeActive || onTitle || !paneActive || inInput) return;

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        const rect = canvas.getBoundingClientRect();
        const visible = rect.top < window.innerHeight && rect.bottom > 0;
        if (visible) {
          e.preventDefault();
          triggerAction();
        }
      }
      if (e.code === 'ArrowDown' && mode === 'dino') {
        runner.ducking = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown') runner.ducking = false;
    });

    function updateFlappy() {
      pod.vy += 0.34;
      pod.y += pod.vy;

      if (frame % 92 === 0) {
        const gap = 124;
        const topH = 44 + Math.random() * (H - gap - 110);
        pipes.push({ x: W + 30, w: 54, topH, gap, passed: false });
      }

      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 3.2;
        if (!p.passed && p.x + p.w < pod.x) {
          p.passed = true;
          score++;
          if (scoreEl) scoreEl.textContent = String(score);
          updateBest(score);
          window.YoRHaAudio?.score();
        }
        // Collision check
        if (
          pod.x + pod.r - 3 > p.x &&
          pod.x - pod.r + 3 < p.x + p.w &&
          (pod.y - pod.r + 3 < p.topH || pod.y + pod.r - 3 > p.topH + p.gap)
        ) {
          state = 'gameover';
          window.YoRHaAudio?.hit();
        }
        if (p.x + p.w < -20) pipes.splice(i, 1);
      }

      if (pod.y + pod.r > H - 16 || pod.y - pod.r < 0) {
        state = 'gameover';
        window.YoRHaAudio?.hit();
      }

      particles.forEach((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
      });
      particles = particles.filter((pt) => pt.life > 0);
    }

    function updateDino() {
      const targetH = runner.ducking && runner.onGround ? 26 : 46;
      runner.h = targetH;
      runner.vy += 0.68;
      runner.y += runner.vy;

      if (runner.y + runner.h >= GROUND_Y) {
        runner.y = GROUND_Y - runner.h;
        runner.vy = 0;
        runner.onGround = true;
      }

      dinoSpeed = Math.min(10.5, 5.4 + score * 0.012);

      if (frame % Math.max(48, Math.round(92 - score * 0.15)) === 0 && Math.random() > 0.15) {
        const isDrone = score > 8 && Math.random() > 0.65;
        if (isDrone) {
          obstacles.push({ x: W + 20, y: GROUND_Y - 58, w: 38, h: 22, type: 'drone' });
        } else {
          const h = 32 + Math.floor(Math.random() * 24);
          obstacles.push({ x: W + 20, y: GROUND_Y - h, w: 24 + Math.random() * 14, h, type: 'machine' });
        }
      }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= dinoSpeed;
        if (
          runner.x + 4 < o.x + o.w - 4 &&
          runner.x + runner.w - 4 > o.x + 4 &&
          runner.y + 4 < o.y + o.h - 4 &&
          runner.y + runner.h - 4 > o.y + 4
        ) {
          state = 'gameover';
          window.YoRHaAudio?.hit();
        }
        if (o.x + o.w < -20) obstacles.splice(i, 1);
      }

      if (frame % 6 === 0) {
        score++;
        if (scoreEl) scoreEl.textContent = String(score);
        updateBest(score);
      }
    }

    function drawBackground() {
      ctx.fillStyle = '#1E1D19';
      ctx.fillRect(0, 0, W, H);

      // Subtle NieR grid lines
      ctx.strokeStyle = 'rgba(218, 212, 187, 0.07)';
      ctx.lineWidth = 1;
      for (let x = -(frame % 40); x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    function drawFlappy() {
      // Ruined City Towers (Pipes)
      pipes.forEach((p) => {
        ctx.fillStyle = '#B4AF9A';
        ctx.fillRect(p.x, 0, p.w, p.topH);
        ctx.fillRect(p.x, p.topH + p.gap, p.w, H - (p.topH + p.gap));

        ctx.fillStyle = '#454138';
        ctx.fillRect(p.x - 4, p.topH - 14, p.w + 8, 14);
        ctx.fillRect(p.x - 4, p.topH + p.gap, p.w + 8, 14);
      });

      // Thruster Particles
      particles.forEach((pt) => {
        ctx.fillStyle = `rgba(200, 90, 68, ${pt.life / 20})`;
        ctx.fillRect(pt.x, pt.y, 4, 4);
      });

      // Pod 042 Sprite
      ctx.save();
      ctx.translate(pod.x, pod.y);
      ctx.rotate(Math.max(-0.45, Math.min(0.55, pod.vy * 0.06)));
      ctx.fillStyle = '#EAE5D1';
      ctx.fillRect(-14, -12, 28, 22);
      ctx.fillStyle = '#454138';
      ctx.fillRect(-10, -8, 20, 14);
      // Glowing Pod Eye
      ctx.fillStyle = '#C85A44';
      ctx.fillRect(4, -4, 6, 6);
      // Pod Arms
      ctx.strokeStyle = '#DAD4BB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 10);
      ctx.lineTo(-10, 18);
      ctx.moveTo(6, 10);
      ctx.lineTo(10, 18);
      ctx.stroke();
      ctx.restore();
    }

    function drawDino() {
      // Desert Horizon Ground
      ctx.strokeStyle = '#DAD4BB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      // Moving ground pebbles
      ctx.fillStyle = 'rgba(218, 212, 187, 0.35)';
      for (let i = 0; i < 16; i++) {
        const gx = ((i * 75 - frame * dinoSpeed) % W + W) % W;
        ctx.fillRect(gx, GROUND_Y + 8 + (i % 3) * 7, 14, 2);
      }

      // YoRHa Runner Character
      ctx.fillStyle = '#EAE5D1';
      ctx.fillRect(runner.x, runner.y, runner.w, runner.h);
      // Blindfold Visor
      ctx.fillStyle = '#1E1D19';
      ctx.fillRect(runner.x + 6, runner.y + 7, runner.w - 8, 7);
      // White Hair Scarf / Trail
      ctx.fillStyle = '#C85A44';
      ctx.fillRect(runner.x - 8, runner.y + 16, 10, 5);

      // Obstacles (Stubby Machines & Drones)
      obstacles.forEach((o) => {
        if (o.type === 'drone') {
          ctx.fillStyle = '#C85A44';
          ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = '#F5F0DC';
          ctx.fillRect(o.x + 6, o.y + 6, 8, 8);
        } else {
          ctx.fillStyle = '#B4AF9A';
          ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = '#C85A44';
          ctx.fillRect(o.x + 5, o.y + 8, 5, 5);
          ctx.fillRect(o.x + o.w - 10, o.y + 8, 5, 5);
        }
      });
    }

    function drawOverlayText() {
      if (state === 'ready') {
        ctx.fillStyle = 'rgba(28, 27, 24, 0.65)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#F2ECDA';
        ctx.font = '700 28px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(mode === 'flappy' ? 'FLAPPY POD 042' : 'YoRHa DESERT RUNNER', W / 2, H / 2 - 14);
        ctx.font = '15px "Share Tech Mono", monospace';
        ctx.fillStyle = '#DAD4BB';
        ctx.fillText('[ CLICK OR PRESS SPACE TO LAUNCH ]', W / 2, H / 2 + 22);
      } else if (state === 'gameover') {
        ctx.fillStyle = 'rgba(28, 27, 24, 0.78)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#C85A44';
        ctx.font = '700 32px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SYSTEM DESTROYED // SCORE: ' + score, W / 2, H / 2 - 12);
        ctx.font = '15px "Share Tech Mono", monospace';
        ctx.fillStyle = '#F2ECDA';
        ctx.fillText('[ CLICK OR PRESS SPACE TO REBOOT UNIT ]', W / 2, H / 2 + 24);
      }
    }

    function loop() {
      if (state === 'playing') {
        frame++;
        if (mode === 'flappy') updateFlappy();
        else updateDino();
      }
      drawBackground();
      if (mode === 'flappy') drawFlappy();
      else drawDino();
      drawOverlayText();
      requestAnimationFrame(loop);
    }

    resetGame(false);
    loop();
  }

  /* ========================================================================
     GAME 2: PASCAL'S VALLEY — STARDEW-STYLE FARMING & ECONOMICS SIM
     ======================================================================== */
  function initFarmingSim() {
    const canvas = document.getElementById('farm-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const COLS = 12;
    const ROWS = 8;
    const TILE = 50; // 600 x 400

    const CROPS = {
      wheat:  { name: 'Golden Wheat', icon: '🌾', seedCost: 15, baseSell: 34, days: 1, color: '#E2C063' },
      radish: { name: 'Bunker Radish', icon: '🥕', seedCost: 28, baseSell: 72, days: 2, color: '#E07A5F' },
      lunar:  { name: 'Lunar Tear', icon: '🌸', seedCost: 60, baseSell: 185, days: 3, color: '#F4F7FF' }
    };

    let day = 1;
    let weather = 'sunny'; // 'sunny' | 'rainy'
    let gold = 150;
    let energy = 30;
    const maxEnergy = 30;
    let activeTool = 'hoe';
    let player = { c: 5, r: 4 };

    const seeds = { wheat: 5, radish: 2, lunar: 1 };
    const harvested = { wheat: 0, radish: 0, lunar: 0 };
    const marketPrice = { wheat: 34, radish: 72, lunar: 185 };
    const marketTrend = { wheat: 0, radish: 0, lunar: 0 };

    // Grid tiles: state: 'grass' | 'tilled', watered: bool, crop: null | { type, age }
    const grid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({ state: 'grass', watered: false, crop: null }))
    );

    // Pre-till a starter patch so the farm immediately looks alive!
    for (let r = 2; r <= 4; r++) {
      for (let c = 3; c <= 6; c++) {
        grid[r][c].state = 'tilled';
        if (r === 2) {
          grid[r][c].crop = { type: 'wheat', age: 1 }; // Ready to harvest right away!
        }
      }
    }

    function logFarm(msg) {
      const logEl = document.getElementById('farm-log');
      if (!logEl) return;
      const line = document.createElement('div');
      line.textContent = `> [Day ${day}] ${msg}`;
      logEl.prepend(line);
      while (logEl.children.length > 15) logEl.removeChild(logEl.lastChild);
    }

    function updateFarmHUD() {
      document.getElementById('farm-day').textContent = String(day);
      document.getElementById('farm-weather').textContent = weather === 'rainy' ? '🌧 RAINY (Auto-Water!)' : '☀ SUNNY';
      document.getElementById('farm-gold').textContent = `${gold} G`;
      document.getElementById('farm-energy').textContent = `${energy} / ${maxEnergy}`;
      document.getElementById('inv-seed-wheat').textContent = String(seeds.wheat);
      document.getElementById('inv-seed-radish').textContent = String(seeds.radish);
      document.getElementById('inv-seed-lunar').textContent = String(seeds.lunar);
      renderMarket();
    }

    function renderMarket() {
      const box = document.getElementById('farm-market-list');
      if (!box) return;
      box.innerHTML = Object.entries(CROPS)
        .map(([key, c]) => {
          const price = marketPrice[key];
          const tr = marketTrend[key];
          const trHtml =
            tr > 0
              ? `<span class="market-trend-up">▲ +${tr}%</span>`
              : tr < 0
              ? `<span class="market-trend-down">▼ ${tr}%</span>`
              : `<span>— 0%</span>`;
          return `
            <div class="market-item-row">
              <div>
                <strong>${c.icon} ${c.name}</strong> (${c.days}d)<br/>
                <span style="font-family:var(--font-mono);font-size:0.72rem;">Sell: ${price}G ${trHtml} | Bag: ${harvested[key]}</span>
              </div>
              <div style="display:flex;gap:4px;">
                <button class="yorha-btn small farm-buy-btn" data-crop="${key}" type="button">Buy ${c.seedCost}G</button>
                <button class="yorha-btn small primary farm-sell-btn" data-crop="${key}" type="button" ${harvested[key] === 0 ? 'disabled style="opacity:0.45;"' : ''}>Sell</button>
              </div>
            </div>`;
        })
        .join('');

      box.querySelectorAll('.farm-buy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.crop;
          const cost = CROPS[k].seedCost;
          if (gold < cost) {
            logFarm(`Not enough gold for ${CROPS[k].name} seeds!`);
            window.YoRHaAudio?.hit();
            return;
          }
          gold -= cost;
          seeds[k]++;
          window.YoRHaAudio?.confirm();
          logFarm(`Bought 1 ${CROPS[k].name} seed for ${cost}G.`);
          updateFarmHUD();
        });
      });

      box.querySelectorAll('.farm-sell-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.crop;
          if (harvested[k] <= 0) return;
          const earned = harvested[k] * marketPrice[k];
          const qty = harvested[k];
          gold += earned;
          harvested[k] = 0;
          window.YoRHaAudio?.score();
          logFarm(`Exported ${qty} ${CROPS[k].name} for +${earned}G on the Global Trade Exchange!`);
          updateFarmHUD();
        });
      });
    }

    function interactTile(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
      player.c = c;
      player.r = r;
      const tile = grid[r][c];

      if (activeTool === 'harvest') {
        if (tile.crop && tile.crop.age >= CROPS[tile.crop.type].days) {
          const t = tile.crop.type;
          harvested[t]++;
          tile.crop = null;
          window.YoRHaAudio?.score();
          logFarm(`Harvested ${CROPS[t].icon} ${CROPS[t].name}! Sell it on the market.`);
          updateFarmHUD();
        } else {
          logFarm('Crop is not ready to harvest yet (water daily & sleep!).');
        }
        return;
      }

      if (energy <= 0) {
        logFarm('Out of energy! Click "Sleep (Next Day)" to recover.');
        window.YoRHaAudio?.hit();
        return;
      }

      if (activeTool === 'hoe') {
        if (tile.state === 'grass') {
          tile.state = 'tilled';
          if (weather === 'rainy') tile.watered = true;
          energy--;
          window.YoRHaAudio?.tick(480, 0.05, 0.08);
          logFarm(`Tilled soil at (${c + 1}, ${r + 1}).`);
        }
      } else if (activeTool === 'water') {
        if (tile.state === 'tilled' && !tile.watered) {
          tile.watered = true;
          energy--;
          window.YoRHaAudio?.tick(720, 0.06, 0.07);
          logFarm(`Watered tile (${c + 1}, ${r + 1}).`);
        }
      } else if (activeTool.startsWith('seed_')) {
        const cropKey = activeTool.replace('seed_', '');
        if (tile.state !== 'tilled') {
          logFarm('Use the Hoe to till grass before planting seeds!');
          return;
        }
        if (tile.crop) {
          logFarm('A crop is already growing here.');
          return;
        }
        if (seeds[cropKey] <= 0) {
          logFarm(`No ${CROPS[cropKey].name} seeds left — buy more on the right!`);
          return;
        }
        seeds[cropKey]--;
        tile.crop = { type: cropKey, age: 0 };
        energy--;
        window.YoRHaAudio?.tick(640, 0.05, 0.07);
        logFarm(`Planted ${CROPS[cropKey].icon} ${CROPS[cropKey].name}.`);
      }

      updateFarmHUD();
    }

    function nextDay() {
      day++;
      energy = maxEnergy;
      const nextRain = Math.random() < 0.3;
      weather = nextRain ? 'rainy' : 'sunny';

      // Grow watered crops
      let grownCount = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const tile = grid[r][c];
          if (tile.crop && tile.watered) {
            if (tile.crop.age < CROPS[tile.crop.type].days) {
              tile.crop.age++;
              grownCount++;
            }
          }
          tile.watered = weather === 'rainy' && tile.state === 'tilled';
        }
      }

      // Fluctuate Global Trade Prices (-25% to +40%)
      Object.keys(CROPS).forEach((k) => {
        const delta = Math.round((Math.random() * 0.65 - 0.25) * 100);
        marketTrend[k] = delta;
        marketPrice[k] = Math.max(10, Math.round(CROPS[k].baseSell * (1 + delta / 100)));
      });

      window.YoRHaAudio?.confirm();
      logFarm(
        `Day ${day} begins! Weather: ${weather.toUpperCase()}. ${grownCount} crop(s) grew. Market prices updated.`
      );
      updateFarmHUD();
    }

    // Tool selector buttons
    document.querySelectorAll('.farm-tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.YoRHaAudio?.tick();
        document.querySelectorAll('.farm-tool-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeTool = btn.dataset.tool;
      });
    });

    document.getElementById('farm-sleep-btn')?.addEventListener('click', nextDay);

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const c = Math.floor(((e.clientX - rect.left) * scaleX) / TILE);
      const r = Math.floor(((e.clientY - rect.top) * scaleY) / TILE);
      interactTile(c, r);
    });

    // Optional WASD walking + Enter/E to use tool
    window.addEventListener('keydown', (e) => {
      const arcadeActive = document.getElementById('arcade')?.classList.contains('active');
      const onTitle = document.body.classList.contains('on-title-screen');
      const active = document.getElementById('game-pane-farm')?.classList.contains('active');
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (!arcadeActive || onTitle || !active || inInput) return;

      if (e.key === 'w' || e.key === 'W') player.r = Math.max(0, player.r - 1);
      if (e.key === 's' || e.key === 'S') player.r = Math.min(ROWS - 1, player.r + 1);
      if (e.key === 'a' || e.key === 'A') player.c = Math.max(0, player.c - 1);
      if (e.key === 'd' || e.key === 'D') player.c = Math.min(COLS - 1, player.c + 1);
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
        interactTile(player.c, player.r);
      }
    });

    function drawFarm() {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = c * TILE;
          const y = r * TILE;
          const tile = grid[r][c];

          // Base grass checker
          ctx.fillStyle = (r + c) % 2 === 0 ? '#7E9C66' : '#75935D';
          ctx.fillRect(x, y, TILE, TILE);

          // Tilled / watered soil
          if (tile.state === 'tilled') {
            ctx.fillStyle = tile.watered ? '#5B422E' : '#8F6A47';
            ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
            ctx.fillStyle = tile.watered ? '#493423' : '#7A5839';
            ctx.fillRect(x + 8, y + 14, TILE - 16, 4);
            ctx.fillRect(x + 8, y + 28, TILE - 16, 4);
          }

          // Crop rendering
          if (tile.crop) {
            const spec = CROPS[tile.crop.type];
            const ratio = Math.min(1, tile.crop.age / spec.days);
            if (ratio < 1) {
              // Growing sprout
              ctx.fillStyle = '#B7E479';
              const sz = 8 + ratio * 10;
              ctx.fillRect(x + TILE / 2 - sz / 2, y + TILE / 2 - sz / 2, sz, sz);
            } else {
              // Mature glowing harvestable crop!
              ctx.fillStyle = 'rgba(255, 245, 195, 0.35)';
              ctx.beginPath();
              ctx.arc(x + TILE / 2, y + TILE / 2, 18, 0, Math.PI * 2);
              ctx.fill();
              ctx.font = '24px serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(spec.icon, x + TILE / 2, y + TILE / 2 + 2);
            }
          }

          // Subtle grid stroke
          ctx.strokeStyle = 'rgba(45, 42, 36, 0.14)';
          ctx.strokeRect(x, y, TILE, TILE);
        }
      }

      // Draw Player YoRHa Farmer Character
      const px = player.c * TILE;
      const py = player.r * TILE;
      ctx.strokeStyle = '#F5F0DC';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
      // Cute Farmer Sprite in corner of selected tile
      ctx.fillStyle = '#2D2A24';
      ctx.fillRect(px + 30, py + 8, 14, 16);
      ctx.fillStyle = '#F5F0DC';
      ctx.fillRect(px + 31, py + 4, 12, 7);

      // Rain effect if rainy
      if (weather === 'rainy') {
        ctx.strokeStyle = 'rgba(198, 232, 255, 0.45)';
        ctx.lineWidth = 1.4;
        const t = Date.now() * 0.12;
        for (let i = 0; i < 36; i++) {
          const rx = (i * 53 + t) % canvas.width;
          const ry = (i * 37 + t * 2.2) % canvas.height;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 11);
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawFarm);
    }

    updateFarmHUD();
    drawFarm();
  }

  /* ========================================================================
     GAME 3: CS2 CASE GACHA OPENING SYSTEM
     ======================================================================== */
  function initCS2Gacha() {
    const trackEl = document.getElementById('cs2-roulette-track');
    const stageEl = document.getElementById('cs2-roulette-stage');
    if (!trackEl || !stageEl) return;

    const RARITIES = {
      blue:   { label: 'Mil-Spec',         color: '#4B69FF', prob: 0.7992, mult: 1 },
      purple: { label: 'Restricted',       color: '#8847FF', prob: 0.1598, mult: 4.5 },
      pink:   { label: 'Classified',       color: '#D32CE6', prob: 0.0320, mult: 18 },
      red:    { label: 'Covert',           color: '#EB4B4B', prob: 0.0064, mult: 68 },
      gold:   { label: '★ Rare Special',   color: '#E4AE39', prob: 0.0026, mult: 360 }
    };

    const CASES = {
      yorha: {
        name: 'YoRHa Tactical Case',
        price: 2.5,
        items: {
          blue:   [{ name: 'USP-S | Bunker Sand', icon: '🔫', val: 0.45 }, { name: 'MP9 | City Ruins', icon: '🔫', val: 0.60 }, { name: 'P250 | Pod Grey', icon: '🔫', val: 0.55 }],
          purple: [{ name: 'Glock-18 | Lunar Tear', icon: '🔫', val: 5.80 }, { name: 'FAMAS | Copied City', icon: '🔫', val: 7.40 }],
          pink:   [{ name: 'Desert Eagle | Black Box', icon: '🔫', val: 28.50 }, { name: 'M4A4 | YoRHa 2B', icon: '🔫', val: 42.00 }],
          red:    [{ name: 'AK-47 | Weight of the World', icon: '🔥', val: 165.00 }, { name: 'AWP | Virtuous Treaty', icon: '🎯', val: 215.00 }],
          gold:   [{ name: '★ Virtuous Contract Katana', icon: '🗡️', val: 1450.00 }, { name: '★ Butterfly Knife | YoRHa Fade', icon: '🔪', val: 1890.00 }]
        }
      },
      kilowatt: {
        name: 'Kilowatt Case',
        price: 2.5,
        items: {
          blue:   [{ name: 'MAC-10 | Light Box', icon: '🔫', val: 0.35 }, { name: 'SSG 08 | Dezastre', icon: '🔫', val: 0.50 }, { name: 'XM1014 | Irezumi', icon: '🔫', val: 0.42 }],
          purple: [{ name: 'Glock-18 | Block-18', icon: '🔫', val: 4.90 }, { name: 'M4A4 | Etch Lord', icon: '🔫', val: 6.20 }],
          pink:   [{ name: 'Zeus x27 | Olympus', icon: '⚡', val: 24.00 }, { name: 'USP-S | Jawbreaker', icon: '🔫', val: 31.00 }],
          red:    [{ name: 'AK-47 | Inheritance', icon: '🔥', val: 148.00 }, { name: 'AWP | Chrome Cannon', icon: '🎯', val: 132.00 }],
          gold:   [{ name: '★ Kukri Knife | Fade', icon: '🔪', val: 1120.00 }, { name: '★ Kukri Knife | Slaughter', icon: '🔪', val: 940.00 }]
        }
      },
      revolution: {
        name: 'Revolution Case',
        price: 2.5,
        items: {
          blue:   [{ name: 'P250 | Re.built', icon: '🔫', val: 0.38 }, { name: 'MP9 | Featherweight', icon: '🔫', val: 0.44 }, { name: 'SCAR-20 | Fragments', icon: '🔫', val: 0.32 }],
          purple: [{ name: 'P90 | Neoqueen', icon: '🔫', val: 4.40 }, { name: 'R8 Revolver | Banana Cannon', icon: '🔫', val: 5.10 }],
          pink:   [{ name: 'AWP | Duality', icon: '🎯', val: 21.50 }, { name: 'UMP-45 | Wild Child', icon: '🔫', val: 18.00 }],
          red:    [{ name: 'M4A4 | Temukau', icon: '🔥', val: 118.00 }, { name: 'AK-47 | Head Shot', icon: '🔥', val: 96.00 }],
          gold:   [{ name: '★ Sport Gloves | Vice', icon: '🧤', val: 1650.00 }, { name: '★ Sport Gloves | Amphibious', icon: '🧤', val: 1290.00 }]
        }
      },
      bravo: {
        name: 'Operation Bravo Case',
        price: 5.0,
        items: {
          blue:   [{ name: 'SG 553 | Wave Spray', icon: '🔫', val: 2.10 }, { name: 'G3SG1 | Demeter', icon: '🔫', val: 2.40 }],
          purple: [{ name: 'USP-S | Overgrowth', icon: '🔫', val: 19.00 }, { name: 'M4A4 | Zirka', icon: '🔫', val: 16.50 }],
          pink:   [{ name: 'AWP | Graphite', icon: '🎯', val: 145.00 }, { name: 'P2000 | Ocean Foam', icon: '🔫', val: 122.00 }],
          red:    [{ name: 'AK-47 | Fire Serpent', icon: '🐉', val: 980.00 }, { name: 'Desert Eagle | Golden Koi', icon: '✨', val: 190.00 }],
          gold:   [{ name: '★ Karambit | Case Hardened (Blue Gem)', icon: '🔪', val: 3850.00 }, { name: '★ M9 Bayonet | Crimson Web', icon: '🔪', val: 2400.00 }]
        }
      }
    };

    let activeCaseKey = 'yorha';
    let balance = 250.0;
    let openedCount = 0;
    let isSpinning = false;
    let inventory = [];

    function rollRarity() {
      const r = Math.random();
      let acc = 0;
      for (const [key, cfg] of Object.entries(RARITIES)) {
        acc += cfg.prob;
        if (r <= acc) return key;
      }
      return 'blue';
    }

    function rollItem(caseKey) {
      const c = CASES[caseKey];
      const rKey = rollRarity();
      const pool = c.items[rKey];
      const base = pool[Math.floor(Math.random() * pool.length)];
      const floatVal = Number(Math.random().toFixed(4));
      let wear = 'Field-Tested';
      let wearMult = 1.0;
      if (floatVal < 0.07) { wear = 'Factory New'; wearMult = 1.85; }
      else if (floatVal < 0.15) { wear = 'Minimal Wear'; wearMult = 1.35; }
      else if (floatVal < 0.38) { wear = 'Field-Tested'; wearMult = 1.0; }
      else if (floatVal < 0.45) { wear = 'Well-Worn'; wearMult = 0.82; }
      else { wear = 'Battle-Scarred'; wearMult = 0.68; }

      const statTrak = Math.random() < 0.1;
      const finalPrice = Number((base.val * wearMult * (statTrak ? 1.65 : 1)).toFixed(2));

      return {
        id: Date.now() + Math.random(),
        name: (statTrak ? 'StatTrak™ ' : '') + base.name,
        icon: rKey === 'gold' ? '★' : base.icon,
        displayIcon: base.icon,
        rarityKey: rKey,
        rarityLabel: RARITIES[rKey].label,
        color: RARITIES[rKey].color,
        wear,
        floatVal,
        price: finalPrice
      };
    }

    function renderStaticPreview() {
      const items = [];
      for (let i = 0; i < 14; i++) {
        items.push(rollItem(activeCaseKey));
      }
      trackEl.style.transition = 'none';
      trackEl.style.transform = 'translateX(0px)';
      trackEl.innerHTML = items
        .map(
          (it) => `
          <div class="cs2-slot" style="--rarity-color:${it.color};">
            <div class="cs2-slot-icon">${it.rarityKey === 'gold' ? '★' : it.displayIcon}</div>
            <div class="cs2-slot-name">${it.rarityKey === 'gold' ? '★ RARE SPECIAL ITEM ★' : it.name}</div>
          </div>`
        )
        .join('');
    }

    function updateCS2UI() {
      document.getElementById('cs2-balance').textContent = `$${balance.toFixed(2)}`;
      document.getElementById('cs2-opened-count').textContent = String(openedCount);
      document.getElementById('cs2-inv-count').textContent = String(inventory.length);
      const vaultTotal = inventory.reduce((s, it) => s + it.price, 0);
      document.getElementById('cs2-vault-value').textContent = `$${vaultTotal.toFixed(2)}`;

      const invGrid = document.getElementById('cs2-inv-grid');
      if (!invGrid) return;
      if (inventory.length === 0) {
        invGrid.innerHTML = `<div style="font-family:var(--font-mono);font-size:0.75rem;color:#7C8294;grid-column:1/-1;padding:0.8rem 0;">Vault empty — unlock a container to start collecting CS2 skins!</div>`;
        return;
      }

      invGrid.innerHTML = inventory
        .map(
          (it, idx) => `
          <div class="cs2-inv-card" style="--rarity-color:${it.color};">
            <div style="font-size:1.3rem;">${it.displayIcon}</div>
            <div style="color:#F2EBD8;font-weight:700;line-height:1.2;">${it.name}</div>
            <div style="color:${it.color};">${it.rarityLabel} • ${it.wear}</div>
            <div style="color:#9DA3B4;">Float: ${it.floatVal} | <strong style="color:#7CE08A;">$${it.price.toFixed(2)}</strong></div>
            <button type="button" data-sell-idx="${idx}">Sell ($${it.price.toFixed(2)})</button>
          </div>`
        )
        .join('');

      invGrid.querySelectorAll('[data-sell-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.sellIdx);
          const [sold] = inventory.splice(i, 1);
          if (sold) {
            balance += sold.price;
            window.YoRHaAudio?.score();
            updateCS2UI();
          }
        });
      });
    }

    function finishUnbox(winner) {
      inventory.unshift(winner);
      const banner = document.getElementById('cs2-result-banner');
      if (banner) banner.style.borderLeftColor = winner.color;
      document.getElementById('cs2-last-item').innerHTML = `<span style="color:${winner.color};">${winner.displayIcon} ${winner.name}</span>`;
      document.getElementById('cs2-last-meta').innerHTML = `${winner.rarityLabel} • ${winner.wear}<br/>Float: ${winner.floatVal} • Value: <strong style="color:#7CE08A;">$${winner.price.toFixed(2)}</strong>`;
      window.YoRHaAudio?.csWin(winner.rarityKey === 'red' || winner.rarityKey === 'gold');
      updateCS2UI();
    }

    function openCase(quick = false) {
      if (isSpinning) return;
      const caseSpec = CASES[activeCaseKey];
      if (balance < caseSpec.price) {
        if (window.showYoRHaToast) window.showYoRHaToast('Insufficient balance! Click "+ $100 Funds" or sell skins.');
        window.YoRHaAudio?.hit();
        return;
      }

      balance -= caseSpec.price;
      openedCount++;
      updateCS2UI();

      const TOTAL_SLOTS = 58;
      const WIN_INDEX = 45;
      const slots = [];
      for (let i = 0; i < TOTAL_SLOTS; i++) {
        slots.push(rollItem(activeCaseKey));
      }
      const winner = slots[WIN_INDEX];

      if (quick) {
        finishUnbox(winner);
        return;
      }

      isSpinning = true;
      document.body.classList.add('cursor-busy');
      const openBtn = document.getElementById('cs2-open-btn');
      if (openBtn) openBtn.disabled = true;

      trackEl.innerHTML = slots
        .map(
          (it) => `
          <div class="cs2-slot" style="--rarity-color:${it.color};">
            <div class="cs2-slot-icon">${it.rarityKey === 'gold' ? '★' : it.displayIcon}</div>
            <div class="cs2-slot-name">${it.rarityKey === 'gold' ? '★ RARE SPECIAL ITEM ★' : it.name}</div>
          </div>`
        )
        .join('');

      const slotPitch = 140; // 132px width + 8px gap
      const stageWidth = stageEl.clientWidth || 700;
      const jitter = (Math.random() - 0.5) * 86;
      const targetX = WIN_INDEX * slotPitch + 66 - stageWidth / 2 + jitter;

      const duration = 4300;
      const startTime = performance.now();
      let lastTickSlot = -1;

      function animate(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Quartic ease-out for authentic CS2 suspenseful slowdown
        const ease = 1 - Math.pow(1 - t, 4);
        const currentX = targetX * ease;
        trackEl.style.transform = `translateX(${-currentX}px)`;

        // Play tick sound every time a new slot passes center needle
        const centerSlot = Math.floor((currentX + stageWidth / 2) / slotPitch);
        if (centerSlot !== lastTickSlot) {
          lastTickSlot = centerSlot;
          window.YoRHaAudio?.csTick();
        }

        if (t < 1) {
          requestAnimationFrame(animate);
        } else {
          isSpinning = false;
          document.body.classList.remove('cursor-busy');
          if (openBtn) openBtn.disabled = false;
          finishUnbox(winner);
        }
      }

      requestAnimationFrame(animate);
    }

    // Bind CS2 UI buttons
    document.querySelectorAll('.cs2-case-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSpinning) return;
        window.YoRHaAudio?.tick();
        document.querySelectorAll('.cs2-case-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCaseKey = btn.dataset.case;
        renderStaticPreview();
      });
    });

    document.getElementById('cs2-open-btn')?.addEventListener('click', () => openCase(false));
    document.getElementById('cs2-quick-btn')?.addEventListener('click', () => openCase(true));
    document.getElementById('cs2-topup-btn')?.addEventListener('click', () => {
      balance += 100;
      window.YoRHaAudio?.confirm();
      updateCS2UI();
    });
    document.getElementById('cs2-sell-all-btn')?.addEventListener('click', () => {
      if (!inventory.length) return;
      const total = inventory.reduce((s, it) => s + it.price, 0);
      balance += total;
      inventory = [];
      window.YoRHaAudio?.score();
      if (window.showYoRHaToast) window.showYoRHaToast(`Sold entire vault for $${total.toFixed(2)}!`);
      updateCS2UI();
    });

    renderStaticPreview();
    updateCS2UI();
  }
})();
