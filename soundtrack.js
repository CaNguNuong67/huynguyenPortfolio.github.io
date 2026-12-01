/* ==========================================================================
   NieR: Automata Complete 46-Track Soundtrack Jukebox & YoRHa Audio Engine
   Includes:
   - Complete 3-Disc (46 tracks) official tracklist with Disc filter & Search
   - Built-in Pod 042 Web Audio Synthesizer (Music Box / 8-Bit Hacking / Ambient)
   - Local MP3/WAV/FLAC file loader
   - Authentic NieR UI SFX & Arcade/CS2 SFX helper (window.YoRHaAudio)
   ========================================================================== */

(function () {
  const NIER_OST_TRACKS = [
    // DISC 1 (15 Tracks)
    { id: 1,  disc: 1, num: '1-01', title: 'Significance - Nothing', dur: '2:39', mood: 'ethereal', bpm: 78 },
    { id: 2,  disc: 1, num: '1-02', title: 'City Ruins - Rays of Light', dur: '6:22', mood: 'ruins', bpm: 92 },
    { id: 3,  disc: 1, num: '1-03', title: 'Peaceful Sleep', dur: '6:50', mood: 'calm', bpm: 74 },
    { id: 4,  disc: 1, num: '1-04', title: 'Memories of Dust', dur: '5:29', mood: 'desert', bpm: 102 },
    { id: 5,  disc: 1, num: '1-05', title: 'Birth of a Wish', dur: '4:40', mood: 'battle', bpm: 128 },
    { id: 6,  disc: 1, num: '1-06', title: 'The Color of Depression', dur: '3:17', mood: 'melancholy', bpm: 76 },
    { id: 7,  disc: 1, num: '1-07', title: 'Amusement Park', dur: '6:19', mood: 'waltz', bpm: 112 },
    { id: 8,  disc: 1, num: '1-08', title: 'A Beautiful Song', dur: '4:06', mood: 'opera', bpm: 124 },
    { id: 9,  disc: 1, num: '1-09', title: 'Voice of no Return - Guitar', dur: '3:51', mood: 'calm', bpm: 84 },
    { id: 10, disc: 1, num: '1-10', title: 'Grandma - Destruction', dur: '5:31', mood: 'battle', bpm: 134 },
    { id: 11, disc: 1, num: '1-11', title: 'Faltering Prayer - Dawn Breeze', dur: '3:12', mood: 'ethereal', bpm: 80 },
    { id: 12, disc: 1, num: '1-12', title: "Emil's Shop", dur: '5:28', mood: 'playful', bpm: 138 },
    { id: 13, disc: 1, num: '1-13', title: 'Treasured Times', dur: '3:47', mood: 'calm', bpm: 82 },
    { id: 14, disc: 1, num: '1-14', title: 'Vague Hope - Cold Rain', dur: '3:36', mood: 'melancholy', bpm: 72 },
    { id: 15, disc: 1, num: '1-15', title: 'Weight of the World (English Version)', dur: '5:45', mood: 'weight', bpm: 88 },

    // DISC 2 (15 Tracks)
    { id: 16, disc: 2, num: '2-01', title: 'Significance', dur: '2:40', mood: 'ethereal', bpm: 80 },
    { id: 17, disc: 2, num: '2-02', title: 'City Ruins - Shade', dur: '6:02', mood: 'ruins', bpm: 88 },
    { id: 18, disc: 2, num: '2-03', title: 'End of the Unknown', dur: '4:31', mood: 'battle', bpm: 132 },
    { id: 19, disc: 2, num: '2-04', title: 'Voice of no Return - Normal', dur: '2:53', mood: 'calm', bpm: 84 },
    { id: 20, disc: 2, num: '2-05', title: 'Pascal', dur: '4:46', mood: 'playful', bpm: 108 },
    { id: 21, disc: 2, num: '2-06', title: 'Forest Kingdom', dur: '5:52', mood: 'desert', bpm: 98 },
    { id: 22, disc: 2, num: '2-07', title: 'Dark Colossus - Kaiju', dur: '6:05', mood: 'battle', bpm: 126 },
    { id: 23, disc: 2, num: '2-08', title: 'Copied City', dur: '3:59', mood: 'ethereal', bpm: 94 },
    { id: 24, disc: 2, num: '2-09', title: 'Wretched Weaponry: Medium/Dynamic', dur: '7:03', mood: 'battle', bpm: 122 },
    { id: 25, disc: 2, num: '2-10', title: 'Possessed by Disease', dur: '5:02', mood: 'opera', bpm: 136 },
    { id: 26, disc: 2, num: '2-11', title: 'Broken Heart', dur: '3:30', mood: 'melancholy', bpm: 74 },
    { id: 27, disc: 2, num: '2-12', title: 'Wretched Weaponry: Quiet', dur: '3:07', mood: 'ethereal', bpm: 86 },
    { id: 28, disc: 2, num: '2-13', title: 'Mourning', dur: '4:51', mood: 'melancholy', bpm: 70 },
    { id: 29, disc: 2, num: '2-14', title: 'Dependent Weakling', dur: '5:06', mood: 'battle', bpm: 130 },
    { id: 30, disc: 2, num: '2-15', title: 'Weight of the World / Kowaretasekainouta', dur: '5:45', mood: 'weight', bpm: 88 },

    // DISC 3 (16 Tracks)
    { id: 31, disc: 3, num: '3-01', title: 'Rebirth & Hope', dur: '0:36', mood: 'ethereal', bpm: 76 },
    { id: 32, disc: 3, num: '3-02', title: 'War & War', dur: '4:32', mood: 'battle', bpm: 132 },
    { id: 33, disc: 3, num: '3-03', title: 'Crumbling Lies - Front', dur: '3:26', mood: 'ethereal', bpm: 90 },
    { id: 34, disc: 3, num: '3-04', title: 'Widespread Illness', dur: '3:18', mood: 'melancholy', bpm: 82 },
    { id: 35, disc: 3, num: '3-05', title: 'Fortress of Lies', dur: '2:49', mood: 'calm', bpm: 78 },
    { id: 36, disc: 3, num: '3-06', title: 'Vague Hope - Spring Rain', dur: '3:35', mood: 'melancholy', bpm: 74 },
    { id: 37, disc: 3, num: '3-07', title: 'Song of the Ancients - Atonement', dur: '5:09', mood: 'opera', bpm: 118 },
    { id: 38, disc: 3, num: '3-08', title: 'Blissful Death', dur: '2:36', mood: 'calm', bpm: 70 },
    { id: 39, disc: 3, num: '3-09', title: 'Emil - Despair', dur: '4:46', mood: 'battle', bpm: 128 },
    { id: 40, disc: 3, num: '3-10', title: 'Faltering Prayer - Starry Sky', dur: '3:44', mood: 'ethereal', bpm: 76 },
    { id: 41, disc: 3, num: '3-11', title: 'Alien Manifestation', dur: '6:27', mood: 'battle', bpm: 130 },
    { id: 42, disc: 3, num: '3-12', title: 'The Tower', dur: '7:42', mood: 'opera', bpm: 116 },
    { id: 43, disc: 3, num: '3-13', title: 'Bipolar Nightmare', dur: '4:59', mood: 'battle', bpm: 142 },
    { id: 44, disc: 3, num: '3-14', title: 'The Sound of the End', dur: '5:26', mood: 'opera', bpm: 124 },
    { id: 45, disc: 3, num: '3-15', title: 'Weight of the World Nouveau - FR Version', dur: '5:47', mood: 'weight', bpm: 88 },
    { id: 46, disc: 3, num: '3-16', title: 'Weight of the World the End of YoRHa', dur: '5:39', mood: 'weight', bpm: 90 }
  ];

  // Distinct musical motifs (MIDI note numbers) per NieR mood
  const MOOD_PATTERNS = {
    ruins:      [64, 67, 71, 74, 71, 67, 62, 66, 69, 74, 71, 69, 64, 67, 72, 71],
    calm:       [60, 64, 67, 72, 71, 67, 64, 62, 57, 60, 64, 69, 67, 64, 62, 60],
    weight:     [62, 65, 69, 74, 72, 69, 67, 65, 62, 67, 70, 74, 76, 74, 72, 69],
    waltz:      [63, 67, 70, 75, 74, 70, 67, 65, 68, 72, 75, 74, 70, 67, 65, 63],
    battle:     [52, 55, 59, 64, 62, 59, 57, 55, 52, 59, 64, 67, 66, 64, 59, 55],
    opera:      [57, 60, 64, 69, 68, 64, 60, 57, 59, 62, 65, 71, 69, 65, 64, 60],
    melancholy: [57, 64, 60, 62, 57, 60, 55, 59, 53, 57, 60, 64, 62, 60, 59, 57],
    ethereal:   [64, 71, 69, 64, 67, 74, 71, 67, 60, 67, 64, 60, 62, 69, 66, 62],
    desert:     [62, 63, 66, 69, 70, 69, 66, 62, 60, 62, 66, 69, 74, 70, 69, 66],
    playful:    [67, 71, 74, 79, 76, 74, 71, 67, 69, 72, 76, 79, 78, 74, 71, 67]
  };

  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let synthTimer = null;
  let stepIdx = 0;
  let isPlaying = false;
  let userPaused = false;
  let autoStarted = false;
  let currentTrackIndex = 1; // Default: City Ruins - Rays of Light
  let currentDiscFilter = 'all';
  let searchQuery = '';
  let localTracks = [];
  let localAudioEl = new Audio();
  let isPlayingLocal = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.45;
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Shared Sound Effects Engine for UI, Games & CS2 Case Roulette
  window.YoRHaAudio = {
    tick(freq = 920, dur = 0.035, vol = 0.08) {
      try {
        const ctx = ensureAudioContext();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch (e) {}
    },
    confirm() {
      this.tick(660, 0.07, 0.09);
      setTimeout(() => this.tick(990, 0.14, 0.09), 65);
    },
    boot() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        setTimeout(() => this.tick(f, 0.22, 0.08), i * 85);
      });
    },
    csTick() {
      this.tick(1350, 0.022, 0.07);
    },
    csWin(isRare) {
      const seq = isRare ? [523, 659, 784, 1046, 1318] : [440, 554, 659];
      seq.forEach((f, i) => setTimeout(() => this.tick(f, 0.25, 0.11), i * 80));
    },
    jump() {
      this.tick(520, 0.06, 0.07);
      setTimeout(() => this.tick(760, 0.07, 0.06), 45);
    },
    score() {
      this.tick(880, 0.06, 0.07);
      setTimeout(() => this.tick(1174, 0.1, 0.07), 55);
    },
    hit() {
      this.tick(160, 0.18, 0.12);
    }
  };

  function getActiveTrackList() {
    return [...NIER_OST_TRACKS, ...localTracks];
  }

  function playSynthStep() {
    if (!isPlaying || isPlayingLocal) return;
    const list = getActiveTrackList();
    const track = list[currentTrackIndex] || NIER_OST_TRACKS[1];
    const pattern = MOOD_PATTERNS[track.mood] || MOOD_PATTERNS.ruins;
    const transpose = ((track.id * 3) % 7) - 3; // Unique key flavor per track!
    const note = pattern[stepIdx % pattern.length] + transpose;
    const bassNote = pattern[Math.floor(stepIdx / 4) * 4 % pattern.length] - 12 + transpose;
    const mode = document.getElementById('synth-voice-mode')?.value || 'musicbox';

    const ctx = ensureAudioContext();
    const now = ctx.currentTime;

    // Lead Voice
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (mode === 'hacking') {
      osc.type = 'square';
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    } else if (mode === 'ambient') {
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    } else {
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    }
    osc.frequency.setValueAtTime(midiToFreq(note), now);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.95);

    // Subtle Harmonic Pad on every 4th step
    if (stepIdx % 4 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = mode === 'hacking' ? 'sawtooth' : 'sine';
      bassOsc.frequency.setValueAtTime(midiToFreq(bassNote), now);
      bassGain.gain.setValueAtTime(0.008, now);
      bassGain.gain.linearRampToValueAtTime(mode === 'hacking' ? 0.08 : 0.15, now + 0.12);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      bassOsc.connect(bassGain);
      bassGain.connect(masterGain);
      bassOsc.start(now);
      bassOsc.stop(now + 1.45);
    }

    stepIdx++;
  }

  function updateNowPlayingUI() {
    const list = getActiveTrackList();
    const track = list[currentTrackIndex] || NIER_OST_TRACKS[1];
    const label = `${track.num}. ${track.title}`;

    const npEl = document.getElementById('ost-now-playing');
    const miniEl = document.getElementById('mini-track-name');
    const playBtn = document.getElementById('ost-play-btn');
    const miniPlayBtn = document.getElementById('mini-play-btn');
    const titleBgmBtn = document.getElementById('title-bgm-btn');
    const badge = document.getElementById('synth-status-badge');
    const dot = document.getElementById('mini-eq-dot');

    if (npEl) npEl.textContent = label;
    if (miniEl) miniEl.textContent = `${isPlayingLocal ? 'LOCAL AUDIO' : 'POD 042 SYNTH'} // ${label}`;
    if (playBtn) playBtn.textContent = isPlaying ? '⏸ PAUSE' : '▶ PLAY SYNTH';
    if (miniPlayBtn) miniPlayBtn.textContent = isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    if (titleBgmBtn) {
      titleBgmBtn.textContent = isPlaying ? '♪ BGM: ON' : '♪ BGM: OFF';
      titleBgmBtn.classList.toggle('playing', isPlaying);
    }
    if (badge) badge.textContent = isPlaying ? 'PLAYING' : 'PAUSED';
    if (dot) dot.classList.toggle('playing', isPlaying);

    // Highlight active row
    document.querySelectorAll('.track-row').forEach((row) => {
      row.classList.toggle('playing', Number(row.dataset.index) === currentTrackIndex);
    });
  }

  function startTrack(index) {
    const list = getActiveTrackList();
    if (index < 0) index = list.length - 1;
    if (index >= list.length) index = 0;
    currentTrackIndex = index;
    const track = list[currentTrackIndex];

    // Stop previous playback
    clearInterval(synthTimer);
    localAudioEl.pause();
    isPlayingLocal = false;

    if (track.localUrl) {
      isPlayingLocal = true;
      localAudioEl.src = track.localUrl;
      localAudioEl.volume = Number(document.getElementById('ost-volume')?.value || 0.45);
      localAudioEl.play().catch(() => {});
      isPlaying = true;
    } else {
      ensureAudioContext();
      isPlaying = true;
      stepIdx = 0;
      const stepMs = Math.round((60 / (track.bpm || 96)) * 500);
      playSynthStep();
      synthTimer = setInterval(playSynthStep, stepMs);
    }

    updateNowPlayingUI();
  }

  function togglePlay() {
    if (isPlaying) {
      userPaused = true;
      isPlaying = false;
      clearInterval(synthTimer);
      localAudioEl.pause();
      updateNowPlayingUI();
    } else {
      userPaused = false;
      startTrack(currentTrackIndex);
    }
  }

  function autoStartOnInteract() {
    if (autoStarted || userPaused || isPlaying) return;
    try {
      const ctx = ensureAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (!userPaused && !isPlaying) {
            autoStarted = true;
            startTrack(currentTrackIndex);
          }
        }).catch(() => {});
      } else {
        autoStarted = true;
        startTrack(currentTrackIndex);
      }
    } catch (e) {}
  }

  window.YoRHaPlayer = {
    autoStart: autoStartOnInteract,
    togglePlay,
    startTrack
  };

  function renderTracklist() {
    const container = document.getElementById('ost-tracklist');
    const countLabel = document.getElementById('ost-count-label');
    if (!container) return;

    const all = getActiveTrackList();
    const filtered = all
      .map((t, idx) => ({ ...t, globalIndex: idx }))
      .filter((t) => {
        const discOk = currentDiscFilter === 'all' || String(t.disc) === String(currentDiscFilter);
        const searchOk = !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase());
        return discOk && searchOk;
      });

    if (countLabel) countLabel.textContent = `${filtered.length} / ${all.length} SHOWN`;

    container.innerHTML = filtered
      .map(
        (t) => `
        <div class="track-row ${t.globalIndex === currentTrackIndex ? 'playing' : ''}" data-index="${t.globalIndex}">
          <span class="track-num">${t.num}</span>
          <div class="track-meta">
            <span class="track-name">${t.title}</span>
            <span class="track-disc-tag">${t.localUrl ? 'LOCAL FILE' : 'DISC ' + t.disc + ' • ' + t.mood.toUpperCase()}</span>
          </div>
          <span class="track-dur">${t.dur}</span>
        </div>`
      )
      .join('');

    container.querySelectorAll('.track-row').forEach((row) => {
      row.addEventListener('click', () => {
        window.YoRHaAudio.tick(820, 0.03, 0.06);
        startTrack(Number(row.dataset.index));
      });
    });
  }

  function initVisualizer() {
    const canvas = document.getElementById('ost-visualizer');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const bars = 28;

    function draw() {
      ctx.fillStyle = '#171613';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let data = new Uint8Array(bars);
      if (analyser && isPlaying && !isPlayingLocal) {
        analyser.getByteFrequencyData(data);
      } else if (isPlaying && isPlayingLocal) {
        for (let i = 0; i < bars; i++) {
          data[i] = 70 + Math.abs(Math.sin(Date.now() * 0.006 + i * 0.6)) * 130;
        }
      } else {
        for (let i = 0; i < bars; i++) {
          data[i] = 14 + Math.abs(Math.sin(Date.now() * 0.002 + i * 0.4)) * 18;
        }
      }

      const barW = (canvas.width - 20) / bars;
      for (let i = 0; i < bars; i++) {
        const val = data[i] / 255;
        const h = Math.max(4, val * (canvas.height - 14));
        const x = 10 + i * barW;
        const y = canvas.height - h - 6;

        ctx.fillStyle = isPlaying ? (i % 5 === 0 ? '#C85A44' : '#DAD4BB') : '#6E695B';
        ctx.fillRect(x, y, barW - 4, h);
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderTracklist();
    updateNowPlayingUI();
    initVisualizer();

    // Disc filter tabs
    document.querySelectorAll('.disc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.YoRHaAudio.tick();
        document.querySelectorAll('.disc-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentDiscFilter = btn.dataset.disc;
        renderTracklist();
      });
    });

    // Search filter
    document.getElementById('ost-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderTracklist();
    });

    // Transport buttons (Main + Sticky Mini-player + Title HUD BGM)
    const bindTransport = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
    bindTransport('ost-play-btn', togglePlay);
    bindTransport('mini-play-btn', togglePlay);
    document.getElementById('title-bgm-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      autoStarted = true;
      togglePlay();
    });
    bindTransport('ost-prev-btn', () => { userPaused = false; startTrack(currentTrackIndex - 1); });
    bindTransport('mini-prev-btn', () => { userPaused = false; startTrack(currentTrackIndex - 1); });
    bindTransport('ost-next-btn', () => { userPaused = false; startTrack(currentTrackIndex + 1); });
    bindTransport('mini-next-btn', () => { userPaused = false; startTrack(currentTrackIndex + 1); });
    bindTransport('ost-shuffle-btn', () => {
      userPaused = false;
      const list = getActiveTrackList();
      startTrack(Math.floor(Math.random() * list.length));
    });

    // Try immediate autoplay if browser permits; otherwise unlock & play on the very first click/keypress!
    try {
      const ctx = ensureAudioContext();
      if (ctx.state === 'running' && !userPaused) {
        autoStarted = true;
        startTrack(currentTrackIndex);
      }
    } catch (e) {}

    const unlockEvents = ['pointerdown', 'keydown', 'touchstart', 'click'];
    const handleFirstGesture = (ev) => {
      if (ev.target && ev.target.id === 'title-bgm-btn') return;
      autoStartOnInteract();
      if (autoStarted || isPlaying) {
        unlockEvents.forEach((evt) => window.removeEventListener(evt, handleFirstGesture, true));
      }
    };
    unlockEvents.forEach((evt) => window.addEventListener(evt, handleFirstGesture, true));

    // Volume slider
    document.getElementById('ost-volume')?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if (masterGain) masterGain.gain.value = v;
      localAudioEl.volume = v;
    });

    // Local audio upload
    document.getElementById('local-audio-input')?.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      files.forEach((f, idx) => {
        localTracks.push({
          id: 100 + localTracks.length + idx,
          disc: 'local',
          num: 'LOC',
          title: f.name.replace(/\.[^/.]+$/, ''),
          dur: 'FILE',
          mood: 'ethereal',
          localUrl: URL.createObjectURL(f)
        });
      });
      currentDiscFilter = 'all';
      renderTracklist();
      startTrack(NIER_OST_TRACKS.length + localTracks.length - files.length);
      if (window.showYoRHaToast) {
        window.showYoRHaToast(`Loaded ${files.length} local soundtrack file(s)!`);
      }
    });

    localAudioEl.addEventListener('ended', () => startTrack(currentTrackIndex + 1));
  });
})();
