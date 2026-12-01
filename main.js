/* ==========================================================================
   YoRHa Portfolio System — Two-Stage NieR Title Screen, Divided Game Scenes,
   Live Chronometer, ID Card, Archive Tabs, JPC Lightbox & Ending [E] Board
   ========================================================================== */

(function () {
  const SCENE_ORDER = ['profile', 'license', 'archive', 'jpc', 'soundtrack', 'arcade', 'messages'];
  let activeScene = 'profile';
  let titleMode = 'press'; // 'press' | 'menu' | 'hidden'
  let selectedMenuIndex = 0;
  let toastTimeout = null;

  window.showYoRHaToast = function (message) {
    const el = document.getElementById('yorha-toast');
    if (!el) return;
    el.textContent = '// ' + message;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 2800);
  };

  /* ========================================================================
     1. GAME TITLE SCREEN (PRESS ANY KEY -> MAIN MENU) & SCENE ROUTER
     ======================================================================== */
  function initTitleAndScenes() {
    const overlay = document.getElementById('intro-screen');
    const pressStage = document.getElementById('title-press-stage');
    const menuStage = document.getElementById('title-menu-stage');
    const continueBtn = document.getElementById('intro-continue-btn');
    const menuBtns = Array.from(document.querySelectorAll('.title-menu-btn'));
    const navTabs = Array.from(document.querySelectorAll('.yorha-nav .nav-item[data-scene]'));
    const scenes = Array.from(document.querySelectorAll('.game-scene'));
    const returnTitleBtn = document.getElementById('return-title-btn');
    const replayBtn = document.getElementById('replay-intro-btn');
    const prevBtn = document.getElementById('prev-scene-btn');
    const nextBtn = document.getElementById('next-scene-btn');
    const canvas = document.getElementById('intro-particles');

    // Drifting light specks / dust motes over City Ruins backdrop
    if (canvas) {
      const ctx = canvas.getContext('2d');
      let w = (canvas.width = window.innerWidth);
      let h = (canvas.height = window.innerHeight);

      window.addEventListener('resize', () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      });

      const specks = Array.from({ length: 65 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.1,
        vy: -0.18 - Math.random() * 0.42,
        vx: (Math.random() - 0.5) * 0.25,
        alpha: 0.2 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      }));

      function drawSpecks() {
        if (titleMode !== 'hidden') {
          ctx.clearRect(0, 0, w, h);
          const t = Date.now() * 0.002;
          specks.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -8) {
              p.y = h + 8;
              p.x = Math.random() * w;
            }
            if (p.x < -8) p.x = w + 8;
            if (p.x > w + 8) p.x = -8;
            const twinkle = p.alpha * (0.6 + 0.4 * Math.sin(t + p.phase));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 252, 240, ${twinkle})`;
            ctx.fill();
          });
        }
        requestAnimationFrame(drawSpecks);
      }
      drawSpecks();
    }

    function updateMenuSelection(idx, playSound = false) {
      if (!menuBtns.length) return;
      selectedMenuIndex = (idx + menuBtns.length) % menuBtns.length;
      menuBtns.forEach((btn, i) => {
        btn.classList.toggle('selected', i === selectedMenuIndex);
      });
      if (playSound) window.YoRHaAudio?.tick(860, 0.03, 0.06);
    }

    function openTitleMenu() {
      if (titleMode !== 'press') return;
      titleMode = 'menu';
      window.YoRHaAudio?.confirm();
      pressStage?.classList.add('is-hidden');
      menuStage?.classList.add('is-visible');
      updateMenuSelection(0, false);
    }

    function switchScene(sceneId, playSound = true) {
      if (!SCENE_ORDER.includes(sceneId)) sceneId = 'profile';
      activeScene = sceneId;

      scenes.forEach((sec) => {
        sec.classList.toggle('active', sec.id === sceneId);
      });
      navTabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.scene === sceneId);
      });

      // Keep selected title menu index synced with active chapter
      const idx = SCENE_ORDER.indexOf(sceneId);
      if (idx >= 0) updateMenuSelection(idx, false);

      // Dismiss title screen if open
      if (titleMode !== 'hidden') {
        titleMode = 'hidden';
        overlay?.classList.add('hidden');
        document.body.classList.remove('on-title-screen');
      }

      window.scrollTo({ top: 0, behavior: 'instant' });
      if (playSound) window.YoRHaAudio?.tick(920, 0.04, 0.07);
    }

    function showTitleScreen(stage = 'menu') {
      titleMode = stage;
      overlay?.classList.remove('hidden');
      document.body.classList.add('on-title-screen');
      if (stage === 'press') {
        pressStage?.classList.remove('is-hidden');
        menuStage?.classList.remove('is-visible');
      } else {
        pressStage?.classList.add('is-hidden');
        menuStage?.classList.add('is-visible');
        const idx = SCENE_ORDER.indexOf(activeScene);
        updateMenuSelection(idx >= 0 ? idx : 0, false);
      }
      window.YoRHaAudio?.tick(640, 0.06, 0.07);
    }

    // Stage 1: Click or press button to reveal Stage 2 Main Menu
    continueBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openTitleMenu();
    });

    overlay?.addEventListener('click', () => {
      if (titleMode === 'press') openTitleMenu();
    });

    // Stage 2: Hover & click menu options
    menuBtns.forEach((btn, idx) => {
      btn.addEventListener('mouseenter', () => {
        if (titleMode === 'menu' && selectedMenuIndex !== idx) {
          updateMenuSelection(idx, true);
        }
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.YoRHaAudio?.boot();
        const target = btn.dataset.enterScene || 'profile';
        switchScene(target, false);
      });
    });

    // Top System Menu tabs
    navTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        switchScene(tab.dataset.scene, true);
      });
    });

    // Quick-jump buttons inside scenes & mini-player
    document.querySelectorAll('[data-open-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchScene(btn.dataset.openScene, true);
      });
    });

    // Prev / Next Sector buttons in bottom footer
    prevBtn?.addEventListener('click', () => {
      const idx = SCENE_ORDER.indexOf(activeScene);
      const prev = SCENE_ORDER[(idx - 1 + SCENE_ORDER.length) % SCENE_ORDER.length];
      switchScene(prev, true);
    });
    nextBtn?.addEventListener('click', () => {
      const idx = SCENE_ORDER.indexOf(activeScene);
      const next = SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];
      switchScene(next, true);
    });

    // Return to Title Screen buttons
    returnTitleBtn?.addEventListener('click', () => showTitleScreen('menu'));
    replayBtn?.addEventListener('click', () => showTitleScreen('menu'));

    // Global Keyboard Navigation (Game-Accurate!)
    window.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

      if (titleMode === 'press') {
        if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
        e.preventDefault();
        openTitleMenu();
        return;
      }

      if (titleMode === 'menu') {
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          updateMenuSelection(selectedMenuIndex + 1, true);
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          updateMenuSelection(selectedMenuIndex - 1, true);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const btn = menuBtns[selectedMenuIndex];
          if (btn) {
            window.YoRHaAudio?.boot();
            switchScene(btn.dataset.enterScene || 'profile', false);
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          showTitleScreen('press');
        }
        return;
      }

      // Inside In-Game Scenes
      if (e.key === 'Escape') {
        const lbOpen = document.getElementById('lightbox-modal')?.classList.contains('open');
        const tmOpen = document.getElementById('timer-modal')?.classList.contains('open');
        if (lbOpen || tmOpen) {
          document.getElementById('lightbox-modal')?.classList.remove('open');
          document.getElementById('timer-modal')?.classList.remove('open');
        } else {
          showTitleScreen('menu');
        }
      } else if (!inInput && activeScene !== 'arcade') {
        // Left / Right arrows switch game sectors (disabled inside Arcade so game controls never clash!)
        if (e.key === 'ArrowRight') {
          const idx = SCENE_ORDER.indexOf(activeScene);
          switchScene(SCENE_ORDER[(idx + 1) % SCENE_ORDER.length], true);
        } else if (e.key === 'ArrowLeft') {
          const idx = SCENE_ORDER.indexOf(activeScene);
          switchScene(SCENE_ORDER[(idx - 1 + SCENE_ORDER.length) % SCENE_ORDER.length], true);
        }
      }
    });
  }

  /* ========================================================================
     2. LIVE DATE, CLOCK, SESSION TIMER & POMODORO FOCUS MODAL
     ======================================================================== */
  function initClockAndTimer() {
    const hudDate = document.getElementById('hud-date');
    const hudTime = document.getElementById('hud-time');
    const titleDate = document.getElementById('title-date');
    const titleTime = document.getElementById('title-time');
    const hudSession = document.getElementById('hud-session');
    const modalDate = document.getElementById('modal-full-date');
    const modalTime = document.getElementById('modal-full-time');

    const startEpoch = Date.now();
    const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const FULL_DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

    const pad = (n) => String(n).padStart(2, '0');

    function tickClock() {
      const now = new Date();
      const y = now.getFullYear();
      const m = pad(now.getMonth() + 1);
      const d = pad(now.getDate());
      const hh = pad(now.getHours());
      const mm = pad(now.getMinutes());
      const ss = pad(now.getSeconds());

      const shortDate = `${y}.${m}.${d} // ${DAYS[now.getDay()]}`;
      const timeStr = `${hh}:${mm}:${ss}`;
      if (hudDate) hudDate.textContent = shortDate;
      if (hudTime) hudTime.textContent = timeStr;
      if (titleDate) titleDate.textContent = shortDate;
      if (titleTime) titleTime.textContent = timeStr;
      if (modalDate) modalDate.textContent = `${FULL_DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${d}, ${y}`;
      if (modalTime) modalTime.textContent = timeStr;

      const elapsedSec = Math.floor((Date.now() - startEpoch) / 1000);
      const sh = pad(Math.floor(elapsedSec / 3600));
      const sm = pad(Math.floor((elapsedSec % 3600) / 60));
      const ss2 = pad(elapsedSec % 60);
      if (hudSession) hudSession.textContent = `${sh}:${sm}:${ss2}`;
    }

    tickClock();
    setInterval(tickClock, 1000);

    // Focus Countdown Timer inside Modal
    const timerModal = document.getElementById('timer-modal');
    const displayEl = document.getElementById('focus-timer-display');
    let focusRemaining = 25 * 60;
    let focusInterval = null;

    function renderFocus() {
      const mm = pad(Math.floor(focusRemaining / 60));
      const ss = pad(focusRemaining % 60);
      if (displayEl) displayEl.textContent = `${mm}:${ss}`;
    }

    document.getElementById('open-timer-modal')?.addEventListener('click', () => {
      window.YoRHaAudio?.tick();
      timerModal?.classList.add('open');
    });

    document.getElementById('timer-modal-close')?.addEventListener('click', () => {
      timerModal?.classList.remove('open');
    });

    timerModal?.addEventListener('click', (e) => {
      if (e.target === timerModal) timerModal.classList.remove('open');
    });

    document.getElementById('focus-start-btn')?.addEventListener('click', () => {
      if (focusInterval) return;
      window.YoRHaAudio?.confirm();
      focusInterval = setInterval(() => {
        if (focusRemaining > 0) {
          focusRemaining--;
          renderFocus();
        } else {
          clearInterval(focusInterval);
          focusInterval = null;
          window.YoRHaAudio?.csWin(true);
          window.showYoRHaToast('Focus Timer Complete!');
        }
      }, 1000);
    });

    document.getElementById('focus-pause-btn')?.addEventListener('click', () => {
      clearInterval(focusInterval);
      focusInterval = null;
      window.YoRHaAudio?.tick();
    });

    document.getElementById('focus-reset-btn')?.addEventListener('click', () => {
      clearInterval(focusInterval);
      focusInterval = null;
      focusRemaining = 25 * 60;
      renderFocus();
      window.YoRHaAudio?.tick();
    });

    document.getElementById('focus-5m-btn')?.addEventListener('click', () => {
      clearInterval(focusInterval);
      focusInterval = null;
      focusRemaining = 5 * 60;
      renderFocus();
      window.YoRHaAudio?.tick();
    });

    renderFocus();
  }

  /* ========================================================================
     3. PERSONAL ID LICENSE CARD INTERACTIONS & COPY BUTTONS
     ======================================================================== */
  function initIDLicense() {
    const stage = document.getElementById('id-card-stage');
    const flipper = document.getElementById('id-card-flipper');
    const flipBtn = document.getElementById('flip-card-btn');
    const themeBtn = document.getElementById('toggle-card-theme');

    const toggleFlip = () => {
      window.YoRHaAudio?.tick(780, 0.04, 0.07);
      flipper?.classList.toggle('flipped');
    };

    flipper?.addEventListener('click', toggleFlip);
    flipBtn?.addEventListener('click', toggleFlip);

    themeBtn?.addEventListener('click', () => {
      if (!stage) return;
      const next = stage.dataset.theme === 'pastel' ? 'yorha' : 'pastel';
      stage.dataset.theme = next;
      window.YoRHaAudio?.confirm();
      window.showYoRHaToast(`ID License Style: ${next === 'pastel' ? 'Pastel Classic' : 'YoRHa Archive'}`);
    });

    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.copy;
        if (!text) return;
        navigator.clipboard?.writeText(text).then(
          () => {
            window.YoRHaAudio?.confirm();
            window.showYoRHaToast(`Copied: ${text}`);
          },
          () => {
            window.showYoRHaToast(`Info: ${text}`);
          }
        );
      });
    });
  }

  /* ========================================================================
     4. ARCHIVE TABS (EDUCATION / EXPERIENCE / CERTS / SKILLS / EXTRA)
     ======================================================================== */
  function initArchiveTabs() {
    const tabs = document.querySelectorAll('.archive-tab');
    const panes = document.querySelectorAll('.archive-pane');
    const titleEl = document.getElementById('archive-panel-title');

    const titles = {
      edu: 'INTEL FILE // EDUCATION',
      exp: 'INTEL FILE // TEACHING EXPERIENCE',
      certs: 'INTEL FILE // AWARDS & CERTIFICATES',
      skills: 'INTEL FILE // PLUG-IN CHIPS (SKILLS)',
      extra: 'INTEL FILE // EXTRACURRICULAR ACTIVITIES'
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.archive;
        window.YoRHaAudio?.tick();
        tabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        panes.forEach((p) => p.classList.remove('active'));
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        document.getElementById(`pane-${key}`)?.classList.add('active');
        if (titleEl && titles[key]) titleEl.textContent = titles[key];
      });
    });
  }

  /* ========================================================================
     5. JPC RECAP LIGHTBOX VIEWER
     ======================================================================== */
  function initLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const imgEl = document.getElementById('lightbox-img');
    const capEl = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');

    document.querySelectorAll('[data-lightbox]').forEach((wrap) => {
      wrap.addEventListener('click', () => {
        window.YoRHaAudio?.confirm();
        if (imgEl) imgEl.src = wrap.dataset.lightbox;
        if (capEl) capEl.textContent = wrap.dataset.caption || 'JPC MEMORY PREVIEW';
        modal?.classList.add('open');
      });
    });

    const closeModal = () => modal?.classList.remove('open');
    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  /* ========================================================================
     6. ENDING [E] VISITOR MESSAGE BOARD
     ======================================================================== */
  function initMessageBoard() {
    const STORAGE_KEY = 'huy_yorha_messages_v1';
    const feedEl = document.getElementById('visitor-msg-feed');
    const badgeEl = document.getElementById('msg-count-badge');
    const formEl = document.getElementById('visitor-msg-form');
    const nameInput = document.getElementById('visitor-name');
    const textInput = document.getElementById('visitor-text');

    const defaultMessages = [
      {
        name: 'Nguyen Vo Huy [HOST]',
        text: 'Thank you for visiting my portfolio! Feel free to put on City Ruins, farm some Lunar Tears, or test your CS2 knife luck!',
        time: '2026.12.01'
      },
      {
        name: 'Pod 042',
        text: 'Proposal: Keep pursuing your curiosity in global trade, economics, and human connection. Victory is within reach.',
        time: '2026.11.28'
      },
      {
        name: 'JPC Squad // FTU',
        text: '2024–2025 with you at Japanese Club was unforgettable! Wishing you all the best on the road ahead!',
        time: '2026.11.20'
      }
    ];

    function loadMessages() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        return Array.isArray(saved) && saved.length ? saved : defaultMessages;
      } catch {
        return defaultMessages;
      }
    }

    let messages = loadMessages();

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function renderMessages() {
      if (!feedEl) return;
      if (badgeEl) badgeEl.textContent = `${messages.length} SIGNALS`;
      feedEl.innerHTML = messages
        .map(
          (m) => `
          <div class="msg-entry">
            <div class="msg-entry-head">
              <strong>${escapeHtml(m.name)}</strong>
              <span>${escapeHtml(m.time)}</span>
            </div>
            <div class="msg-entry-body">${escapeHtml(m.text)}</div>
          </div>`
        )
        .join('');
    }

    document.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        window.YoRHaAudio?.tick();
        if (textInput) textInput.value = chip.dataset.preset || '';
      });
    });

    formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (nameInput?.value || '').trim();
      const text = (textInput?.value || '').trim();
      if (!name || !text) return;

      const now = new Date();
      const stamp = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
      messages.unshift({ name, text, time: stamp });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      renderMessages();
      formEl.reset();
      window.YoRHaAudio?.confirm();
      window.showYoRHaToast('Message transmitted to the Ending [E] Network!');
    });

    renderMessages();
  }

  function initClickRipple() {
    window.addEventListener('pointerdown', (e) => {
      const ripple = document.createElement('span');
      ripple.className = 'yorha-click-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 440);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTitleAndScenes();
    initClockAndTimer();
    initIDLicense();
    initArchiveTabs();
    initLightbox();
    initMessageBoard();
    initClickRipple();
  });
})();
