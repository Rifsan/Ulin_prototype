(() => {
  'use strict';

  const STATE_LABELS = {
    idle: 'Siaga',
    wave: 'Menyapa',
    listening: 'Mendengarkan',
    thinking: 'Memeriksa data',
    speaking: 'Menjawab',
    alert: 'Perhatian',
  };

  const DEFAULT_CAPTIONS = {
    idle: 'Klik saya atau ketik pertanyaan di bawah.',
    wave: 'Halo, saya Sari. Ada tiket atau stok yang ingin dicek?',
    listening: 'Saya menyimak pertanyaan Anda.',
    thinking: 'Sedang memeriksa data ULIN Samarinda.',
    speaking: 'Berikut informasi terbaru dari sistem ULIN.',
    alert: 'Terdapat kondisi prioritas yang perlu diperhatikan.',
  };

  const MOUTH_PATHS = {
    idle: 'M 121 90 Q 130 96 139 90',
    happy: 'M 119 88 Q 130 99 141 88 Q 130 94 119 88 Z',
    talk1: 'M 122 89 Q 130 94 138 89 Q 130 97 122 89 Z',
    talk2: 'M 121 88 Q 130 92 139 88 Q 130 101 121 88 Z',
    talk3: 'M 124 89 Q 130 93 136 89 Q 130 96 124 89 Z',
    think: 'M 124 92 Q 131 90 137 92',
    alert: 'M 122 93 Q 130 88 138 93',
  };

  function buildStageSvg() {
    return `
      <svg id="av-svg" viewBox="0 0 260 170" class="av-svg" role="img" aria-label="Avatar interaktif Sari Asisten ULIN">
        <defs>
          <linearGradient id="av-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#24140b"/>
            <stop offset="55%" stop-color="#4b2d18"/>
            <stop offset="100%" stop-color="#6e421b"/>
          </linearGradient>
          <radialGradient id="av-halo-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f3e9d2" stop-opacity="0.34"/>
            <stop offset="68%" stop-color="#d1955b" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#6e421b" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="av-hair-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c1910"/>
            <stop offset="100%" stop-color="#140b06"/>
          </linearGradient>
          <linearGradient id="av-skin-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f8d8b8"/>
            <stop offset="100%" stop-color="#ebc09a"/>
          </linearGradient>
          <linearGradient id="av-vest-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4f311d"/>
            <stop offset="100%" stop-color="#2e1b0f"/>
          </linearGradient>
        </defs>

        <!-- Studio Backdrop -->
        <rect width="260" height="170" fill="url(#av-bg)"/>
        <path d="M0 142 Q40 132 82 140 T170 138 T260 134 V170 H0 Z" fill="#1e1109" opacity="0.58"/>
        <rect x="22" y="114" width="16" height="32" rx="2" fill="#2e1b0f" opacity="0.55"/>
        <rect x="42" y="102" width="14" height="44" rx="2" fill="#2e1b0f" opacity="0.45"/>
        <rect x="206" y="108" width="18" height="38" rx="2" fill="#2e1b0f" opacity="0.5"/>
        <rect x="228" y="120" width="14" height="26" rx="2" fill="#2e1b0f" opacity="0.42"/>

        <!-- Status Halo & Radar Orbit -->
        <circle id="av-halo" cx="130" cy="84" r="68" fill="url(#av-halo-grad)"/>
        <g id="av-orbit" class="av-orbit-ring">
          <circle cx="130" cy="84" r="56" fill="none" stroke="#efe3c8" stroke-width="1.2" stroke-dasharray="10 8" opacity="0.28"/>
          <circle cx="186" cy="84" r="3" fill="#d1955b" opacity="0.85"/>
          <circle cx="74" cy="84" r="2.2" fill="#efe3c8" opacity="0.7"/>
        </g>

        <!-- Voice Equalizer Bars -->
        <g id="av-eq" class="av-eq" aria-hidden="true">
          <rect class="av-eq-bar" x="28" y="76" width="4" height="18" rx="2" fill="#efe3c8"/>
          <rect class="av-eq-bar b2" x="36" y="68" width="4" height="34" rx="2" fill="#d1955b"/>
          <rect class="av-eq-bar b3" x="44" y="74" width="4" height="22" rx="2" fill="#efe3c8"/>
          <rect class="av-eq-bar b4" x="212" y="74" width="4" height="22" rx="2" fill="#efe3c8"/>
          <rect class="av-eq-bar b5" x="220" y="68" width="4" height="34" rx="2" fill="#d1955b"/>
          <rect class="av-eq-bar b6" x="228" y="76" width="4" height="18" rx="2" fill="#efe3c8"/>
        </g>

        <!-- Rig Root Bone -->
        <g id="av-root">
          <!-- Back Hair Bone (Secondary Physics) -->
          <g id="av-hair-back">
            <path d="M90 66 C82 92 84 128 96 144 C112 148 148 148 164 144 C176 128 178 92 170 66 Z" fill="url(#av-hair-grad)"/>
            <path d="M92 92 C86 112 88 134 94 146" fill="none" stroke="#4f311d" stroke-width="2" opacity="0.45"/>
            <path d="M168 92 C174 112 172 134 166 146" fill="none" stroke="#4f311d" stroke-width="2" opacity="0.45"/>
          </g>

          <!-- Left Arm Bone (Viewer Left) -->
          <g id="av-arm-l">
            <path d="M96 128 C82 134 76 150 78 170 L96 170 C96 154 99 144 104 136 Z" fill="#faf5e8" stroke="#c2aa7c" stroke-width="1.2"/>
            <path d="M78 160 L96 160 L96 170 L78 170 Z" fill="#3b2314"/>
          </g>

          <!-- Right Arm Bone (Viewer Right - Interactive Wave / Think / Speak) -->
          <g id="av-arm-r">
            <path d="M164 128 C178 134 184 150 182 170 L164 170 C164 154 161 144 156 136 Z" fill="#faf5e8" stroke="#c2aa7c" stroke-width="1.2"/>
            <path d="M180 156 C188 152 192 158 188 166 C184 171 174 170 172 165 Z" fill="url(#av-skin-grad)" stroke="#b8845d" stroke-width="1.2"/>
          </g>

          <!-- Torso Bone -->
          <g id="av-torso">
            <!-- Cream Shirt -->
            <path d="M98 124 C104 114 118 111 130 111 C142 111 156 114 162 124 L170 170 L90 170 Z" fill="#faf5e8" stroke="#d9c7a3" stroke-width="1.4"/>
            <!-- Collar -->
            <path d="M119 112 L130 128 L141 112" fill="none" stroke="#c2aa7c" stroke-width="2" stroke-linejoin="round"/>
            <!-- ULIN Coordinator Vest -->
            <path d="M98 124 L115 117 L124 148 L124 170 L90 170 Z" fill="url(#av-vest-grad)"/>
            <path d="M162 124 L145 117 L136 148 L136 170 L170 170 Z" fill="url(#av-vest-grad)"/>
            <!-- Shoulder Straps -->
            <rect x="103" y="120" width="12" height="5" rx="2" fill="#8c5829"/>
            <rect x="145" y="120" width="12" height="5" rx="2" fill="#8c5829"/>
            <!-- Lanyard & U Badge -->
            <path d="M120 116 L130 144 L140 116" fill="none" stroke="#b8763a" stroke-width="2.5"/>
            <rect x="122" y="143" width="16" height="19" rx="3" fill="#efe3c8" stroke="#6e421b" stroke-width="1.3"/>
            <path d="M126 147 H128.5 V155 L127.2 156.5 L126 155 Z M131.5 147 H134 V155 L132.8 156.5 L131.5 155 Z M128.7 154 H131.3 V157 L130 158.5 L128.7 157 Z" fill="#3b2314"/>
          </g>

          <!-- Neck -->
          <rect x="122" y="99" width="16" height="19" rx="6" fill="#e5b48c"/>
          <path d="M122 103 Q130 109 138 103 L138 99 L122 99 Z" fill="#c79167" opacity="0.45"/>

          <!-- Head Bone (Pivot at Neck) -->
          <g id="av-head">
            <!-- Ears -->
            <ellipse cx="95" cy="75" rx="5.5" ry="8" fill="#ebc09a" stroke="#c79167" stroke-width="1"/>
            <ellipse cx="165" cy="75" rx="5.5" ry="8" fill="#ebc09a" stroke="#c79167" stroke-width="1"/>

            <!-- Operator Headset Band -->
            <path d="M94 69 C94 34 166 34 166 69" fill="none" stroke="#3b2314" stroke-width="5.5" stroke-linecap="round"/>
            <path d="M98 67 C98 38 162 38 162 67" fill="none" stroke="#8c5829" stroke-width="1.4" stroke-linecap="round"/>

            <!-- Face Shape -->
            <path d="M96 66 C96 42 164 42 164 66 C164 90 149 107 130 107 C111 107 96 90 96 66 Z" fill="url(#av-skin-grad)" stroke="#c79167" stroke-width="1.2"/>

            <!-- Blush -->
            <ellipse cx="109" cy="84" rx="7" ry="4" fill="#d98263" opacity="0.28"/>
            <ellipse cx="151" cy="84" rx="7" ry="4" fill="#d98263" opacity="0.28"/>

            <!-- Nose -->
            <path d="M130 76 Q128 81 131 82" fill="none" stroke="#c08861" stroke-width="1.4" stroke-linecap="round"/>

            <!-- Eyebrows -->
            <path id="av-brow-l" d="M107 62 Q114 58 122 61" fill="none" stroke="#2c1910" stroke-width="2.6" stroke-linecap="round"/>
            <path id="av-brow-r" d="M138 61 Q146 58 153 62" fill="none" stroke="#2c1910" stroke-width="2.6" stroke-linecap="round"/>

            <!-- Eyes Group (Open) -->
            <g id="av-eyes-open">
              <!-- Eye Whites -->
              <ellipse cx="114.5" cy="72.5" rx="8.2" ry="7.2" fill="#fffdf8" stroke="#3b2314" stroke-width="1.2"/>
              <ellipse cx="145.5" cy="72.5" rx="8.2" ry="7.2" fill="#fffdf8" stroke="#3b2314" stroke-width="1.2"/>
              <!-- Pupils (Cursor Tracking) -->
              <g id="av-pupils">
                <circle cx="114.5" cy="72.8" r="4.8" fill="#3b2314"/>
                <circle cx="114.5" cy="73.2" r="2.2" fill="#180f0a"/>
                <circle cx="116.4" cy="70.8" r="1.5" fill="#fffdf8"/>
                <circle cx="112.9" cy="74.8" r="0.8" fill="#efe3c8"/>
                <circle cx="145.5" cy="72.8" r="4.8" fill="#3b2314"/>
                <circle cx="145.5" cy="73.2" r="2.2" fill="#180f0a"/>
                <circle cx="147.4" cy="70.8" r="1.5" fill="#fffdf8"/>
                <circle cx="143.9" cy="74.8" r="0.8" fill="#efe3c8"/>
              </g>
              <!-- Upper Lash Line -->
              <path d="M105.5 71 Q114.5 63.5 123.5 71" fill="none" stroke="#1e1109" stroke-width="2.3" stroke-linecap="round"/>
              <path d="M136.5 71 Q145.5 63.5 154.5 71" fill="none" stroke="#1e1109" stroke-width="2.3" stroke-linecap="round"/>
            </g>

            <!-- Eyelids (Blink) -->
            <g id="av-lids" opacity="0">
              <path d="M106 73 Q114.5 78 123 73" fill="none" stroke="#2c1910" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M137 73 Q145.5 78 154 73" fill="none" stroke="#2c1910" stroke-width="2.5" stroke-linecap="round"/>
            </g>

            <!-- Happy Eyes (Wave) -->
            <g id="av-eyes-happy" opacity="0">
              <path d="M107 74 Q114.5 66 122 74" fill="none" stroke="#2c1910" stroke-width="2.8" stroke-linecap="round"/>
              <path d="M138 74 Q145.5 66 153 74" fill="none" stroke="#2c1910" stroke-width="2.8" stroke-linecap="round"/>
            </g>

            <!-- Mouth (Lip-Sync Target) -->
            <path id="av-mouth" d="${MOUTH_PATHS.idle}" fill="none" stroke="#7d442d" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Front Hair / Bangs (Secondary Lag) -->
            <g id="av-hair-front">
              <path d="M92 67 C90 42 110 34 130 34 C150 34 170 42 168 67 C163 54 152 48 140 49 C134 56 122 57 115 51 C106 52 97 57 92 67 Z" fill="url(#av-hair-grad)"/>
              <path d="M104 44 C118 39 140 39 154 46" fill="none" stroke="#6e421b" stroke-width="2" opacity="0.45" stroke-linecap="round"/>
              <path d="M94 64 C91 78 92 94 97 104" fill="none" stroke="#2c1910" stroke-width="6" stroke-linecap="round"/>
              <path d="M166 64 C169 78 168 94 163 104" fill="none" stroke="#2c1910" stroke-width="6" stroke-linecap="round"/>
            </g>

            <!-- Headset Ear Cups & Mic Boom -->
            <rect x="88" y="64" width="11" height="22" rx="5" fill="#3b2314" stroke="#8c5829" stroke-width="1.3"/>
            <rect x="161" y="64" width="11" height="22" rx="5" fill="#3b2314" stroke="#8c5829" stroke-width="1.3"/>
            <path d="M93 84 Q102 98 122 96" fill="none" stroke="#24140b" stroke-width="2.5" stroke-linecap="round"/>
            <circle id="av-mic-led" cx="122" cy="96" r="3" fill="#7cc493" stroke="#24140b" stroke-width="1"/>
          </g>
        </g>
      </svg>`;
  }

  function renderMiniPortrait() {
    return `
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#3b2314"/>
        <circle cx="24" cy="24" r="19" fill="#6e421b" opacity="0.45"/>
        <path d="M12 24 C12 10 36 10 36 24 L37 38 C32 41 16 41 11 38 Z" fill="#1e1109"/>
        <path d="M15 44 C17 37 31 37 33 44 Z" fill="#faf5e8"/>
        <ellipse cx="24" cy="25" rx="10" ry="11" fill="#f3cfa8"/>
        <path d="M13 22 C13 13 35 13 35 22 C31 18 26 17 21 19 C17 18 15 20 13 22 Z" fill="#2c1910"/>
        <g class="av-fab-blink">
          <circle cx="20" cy="25" r="1.9" fill="#2c1910"/>
          <circle cx="28" cy="25" r="1.9" fill="#2c1910"/>
        </g>
        <path d="M21 30 Q24 33 27 30" fill="none" stroke="#7d442d" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="34" cy="14" r="4" fill="#7cc493" stroke="#3b2314" stroke-width="1.5"/>
      </svg>`;
  }

  const osReducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rig = {
    mounted: false,
    open: false,
    compact: false,
    voiceEnabled: false,
    userReducedMotion: false,
    state: 'idle',
    rafId: null,
    startTime: performance.now(),
    pointerX: 0,
    pointerY: 0,
    curX: 0,
    curY: 0,
    hairLagX: 0,
    nextBlinkAt: performance.now() + 2600,
    blinkUntil: 0,
    speakUntil: 0,
    revertTimer: null,
    els: {},
  };

  function isMotionReduced() {
    return osReducedMotion
      || rig.userReducedMotion
      || document.documentElement.getAttribute('data-a11y-motion') === 'reduce';
  }

  function isDeafVisual() {
    return document.documentElement.getAttribute('data-a11y-deaf') === 'true';
  }

  function resetPose() {
    if (rig.els.root) rig.els.root.setAttribute('transform', 'translate(0, 0) rotate(0 130 170)');
    if (rig.els.head) rig.els.head.setAttribute('transform', 'translate(0, 0) rotate(0 130 108)');
    if (rig.els.hairBack) rig.els.hairBack.setAttribute('transform', 'translate(0, 0) rotate(0 130 60)');
    if (rig.els.hairFront) rig.els.hairFront.setAttribute('transform', 'translate(0, 0)');
    if (rig.els.pupils) rig.els.pupils.setAttribute('transform', 'translate(0, 0)');
    if (rig.els.armR) rig.els.armR.setAttribute('transform', 'rotate(0 164 134)');
    if (rig.els.armL) rig.els.armL.setAttribute('transform', 'rotate(0 96 134)');
    if (rig.els.eyesOpen) rig.els.eyesOpen.setAttribute('opacity', '1');
    if (rig.els.lids) rig.els.lids.setAttribute('opacity', '0');
    if (rig.els.eyesHappy) rig.els.eyesHappy.setAttribute('opacity', '0');
    applyMouth(rig.state === 'alert' ? 'alert' : rig.state === 'thinking' ? 'think' : 'idle', false);
  }

  function cacheEls() {
    rig.els = {
      stage: document.getElementById('avatar-stage'),
      canvas: document.getElementById('avatar-stage-canvas'),
      statusText: document.getElementById('avatar-status-text'),
      caption: document.getElementById('avatar-caption'),
      voiceBtn: document.getElementById('btn-avatar-voice'),
      collapseBtn: document.getElementById('btn-avatar-collapse'),
      root: document.getElementById('av-root'),
      hairBack: document.getElementById('av-hair-back'),
      hairFront: document.getElementById('av-hair-front'),
      head: document.getElementById('av-head'),
      pupils: document.getElementById('av-pupils'),
      eyesOpen: document.getElementById('av-eyes-open'),
      eyesHappy: document.getElementById('av-eyes-happy'),
      lids: document.getElementById('av-lids'),
      browL: document.getElementById('av-brow-l'),
      browR: document.getElementById('av-brow-r'),
      mouth: document.getElementById('av-mouth'),
      armL: document.getElementById('av-arm-l'),
      armR: document.getElementById('av-arm-r'),
      micLed: document.getElementById('av-mic-led'),
    };
  }

  function applyMouth(key, filled) {
    const m = rig.els.mouth;
    if (!m) return;
    m.setAttribute('d', MOUTH_PATHS[key] || MOUTH_PATHS.idle);
    m.setAttribute('fill', filled ? '#9c523e' : 'none');
  }

  function applyStateVisuals() {
    const st = rig.state;
    const stage = rig.els.stage;
    if (stage) {
      stage.classList.remove('state-idle', 'state-wave', 'state-listening', 'state-thinking', 'state-speaking', 'state-alert');
      stage.classList.add(`state-${st}`);
    }
    if (rig.els.statusText) rig.els.statusText.textContent = STATE_LABELS[st] || 'Siaga';
    if (rig.els.micLed) {
      const ledColor = st === 'thinking' ? '#eab668' : st === 'alert' ? '#f08a7e' : st === 'speaking' ? '#efe3c8' : '#7cc493';
      rig.els.micLed.setAttribute('fill', ledColor);
    }
    if (rig.els.browL && rig.els.browR) {
      if (st === 'thinking') {
        rig.els.browL.setAttribute('d', 'M107 60 Q114 55 122 59');
        rig.els.browR.setAttribute('d', 'M138 63 Q146 61 153 63');
      } else if (st === 'alert') {
        rig.els.browL.setAttribute('d', 'M107 59 Q114 61 122 64');
        rig.els.browR.setAttribute('d', 'M138 64 Q146 61 153 59');
      } else if (st === 'wave' || st === 'listening') {
        rig.els.browL.setAttribute('d', 'M107 59 Q114 55 122 59');
        rig.els.browR.setAttribute('d', 'M138 59 Q146 55 153 59');
      } else {
        rig.els.browL.setAttribute('d', 'M107 62 Q114 58 122 61');
        rig.els.browR.setAttribute('d', 'M138 61 Q146 58 153 62');
      }
    }
  }

  function setState(next, opts = {}) {
    if (!STATE_LABELS[next]) next = 'idle';
    clearTimeout(rig.revertTimer);
    rig.state = next;
    applyStateVisuals();

    if (rig.els.caption) {
      rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS[next] || DEFAULT_CAPTIONS.idle;
    }

    if (opts.autoRevertMs && opts.autoRevertMs > 0) {
      rig.revertTimer = setTimeout(() => {
        if (rig.state === next) setState('idle');
      }, opts.autoRevertMs);
    } else if (next === 'wave') {
      rig.revertTimer = setTimeout(() => {
        if (rig.state === 'wave') setState('idle');
      }, 1750);
    }
    if (next === 'speaking' && !opts.keepSpeaking) {
      const dur = opts.durationMs || 2600;
      rig.speakUntil = performance.now() + dur;
      rig.revertTimer = setTimeout(() => {
        if (rig.state === 'speaking') setState('idle');
      }, dur);
    }
  }

  function tick(now) {
    if (!rig.open || isMotionReduced()) {
      rig.rafId = null;
      return;
    }
    const t = (now - rig.startTime) / 1000;
    const st = rig.state;

    // Target gaze coordinates
    let targetX = rig.pointerX;
    let targetY = rig.pointerY;
    if (st === 'thinking') { targetX = 0.65; targetY = -0.55; }
    else if (st === 'listening') { targetX = rig.pointerX * 0.35; targetY = 0.55; }

    // Spring-like damping for Live2D feel
    rig.curX += (targetX - rig.curX) * 0.1;
    rig.curY += (targetY - rig.curY) * 0.1;
    rig.hairLagX += (rig.curX - rig.hairLagX) * 0.055;

    // Breathing & Root Motion
    const breathY = Math.sin(t * 1.9) * 1.8;
    const rootRot = Math.sin(t * 0.95) * 0.9 + rig.curX * 1.2;
    if (rig.els.root) {
      rig.els.root.setAttribute('transform', `translate(0, ${breathY.toFixed(2)}) rotate(${rootRot.toFixed(2)} 130 170)`);
    }

    // Head Tracking & Pose Tilt
    let headRot = rig.curX * 7.5;
    let headY = rig.curY * 2.5 + Math.sin(t * 1.9 - 0.5) * 1.2;
    if (st === 'thinking') headRot += 5.5;
    else if (st === 'listening') headRot -= 4.2;
    else if (st === 'speaking') headY += Math.sin(t * 8.5) * 1.1;
    else if (st === 'wave') headRot += Math.sin(t * 5.2) * 3;
    if (rig.els.head) {
      rig.els.head.setAttribute('transform', `translate(${(rig.curX * 2.8).toFixed(2)}, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)} 130 108)`);
    }

    // Hair Secondary Motion
    if (rig.els.hairBack) {
      rig.els.hairBack.setAttribute('transform', `translate(${(-rig.hairLagX * 3.8).toFixed(2)}, ${(breathY * 0.5).toFixed(2)}) rotate(${(-rig.hairLagX * 2.2).toFixed(2)} 130 60)`);
    }
    if (rig.els.hairFront) {
      rig.els.hairFront.setAttribute('transform', `translate(${(rig.hairLagX * 1.6).toFixed(2)}, ${(Math.sin(t * 1.9) * 0.6).toFixed(2)})`);
    }

    // Pupil Tracking
    if (rig.els.pupils) {
      const px = Math.max(-2.6, Math.min(2.6, rig.curX * 2.7));
      const py = Math.max(-1.8, Math.min(1.8, rig.curY * 1.9));
      rig.els.pupils.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
    }

    // Arms Rigging
    if (rig.els.armR) {
      if (st === 'wave') {
        const w = -48 + Math.sin(t * 12) * 16;
        rig.els.armR.setAttribute('transform', `rotate(${w.toFixed(2)} 164 134)`);
      } else if (st === 'thinking') {
        rig.els.armR.setAttribute('transform', `translate(-10, -8) rotate(-32 164 134)`);
      } else if (st === 'speaking') {
        const s = -10 + Math.sin(t * 6.5) * 6;
        rig.els.armR.setAttribute('transform', `rotate(${s.toFixed(2)} 164 134)`);
      } else {
        const id = Math.sin(t * 1.4) * 2.2;
        rig.els.armR.setAttribute('transform', `rotate(${id.toFixed(2)} 164 134)`);
      }
    }
    if (rig.els.armL) {
      const l = st === 'speaking' ? Math.sin(t * 6.5 + 1.2) * 4.5 : -Math.sin(t * 1.4) * 2;
      rig.els.armL.setAttribute('transform', `rotate(${l.toFixed(2)} 96 134)`);
    }

    // Blinking & Happy Eyes
    const isHappyEye = st === 'wave';
    let isBlinking = false;
    if (!isHappyEye) {
      if (now >= rig.nextBlinkAt) {
        rig.blinkUntil = now + 135;
        rig.nextBlinkAt = now + 2800 + Math.random() * 2700;
      }
      isBlinking = now < rig.blinkUntil;
    }
    if (rig.els.eyesOpen) rig.els.eyesOpen.setAttribute('opacity', isHappyEye || isBlinking ? '0' : '1');
    if (rig.els.lids) rig.els.lids.setAttribute('opacity', isBlinking ? '1' : '0');
    if (rig.els.eyesHappy) rig.els.eyesHappy.setAttribute('opacity', isHappyEye ? '1' : '0');

    // Mouth Lip-Sync
    if (st === 'speaking' || now < rig.speakUntil) {
      const frame = Math.floor(t * 9.5) % 4;
      const keys = ['talk1', 'talk2', 'talk3', 'idle'];
      applyMouth(keys[frame], frame < 3);
    } else if (st === 'wave') {
      applyMouth('happy', true);
    } else if (st === 'thinking') {
      applyMouth('think', false);
    } else if (st === 'alert') {
      applyMouth('alert', false);
    } else {
      applyMouth('idle', false);
    }

    rig.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (isMotionReduced() || rig.rafId !== null || !rig.open) return;
    rig.startTime = performance.now();
    rig.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rig.rafId !== null) {
      cancelAnimationFrame(rig.rafId);
      rig.rafId = null;
    }
  }

  function setReducedMotion(flag) {
    rig.userReducedMotion = Boolean(flag);
    if (isMotionReduced()) {
      stopLoop();
      resetPose();
    } else if (rig.open) {
      startLoop();
    }
  }

  function syncVoiceButton() {
    if (!rig.els.voiceBtn) return;
    const blocked = isDeafVisual();
    rig.els.voiceBtn.classList.toggle('active', rig.voiceEnabled && !blocked);
    rig.els.voiceBtn.setAttribute('aria-pressed', String(rig.voiceEnabled && !blocked));
    rig.els.voiceBtn.textContent = blocked ? 'Suara Nonaktif' : (rig.voiceEnabled ? 'Suara Aktif' : 'Suara');
  }

  function setVoiceEnabled(flag, opts = {}) {
    rig.voiceEnabled = Boolean(flag);
    if (!rig.voiceEnabled) stopSpeech();
    syncVoiceButton();
    if (!opts.silent) {
      setState('wave', {
        caption: rig.voiceEnabled ? 'Suara diaktifkan untuk balasan berikutnya.' : 'Mode senyap aktif. Teks balasan tetap tampil lengkap.',
        autoRevertMs: 1800,
      });
    }
    return rig.voiceEnabled;
  }

  function stopSpeech() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }

  function speak(rawText) {
    const clean = String(rawText || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/•/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 320);

    const estMs = Math.min(5200, Math.max(1800, clean.length * 42));
    if (rig.voiceEnabled && !isDeafVisual() && window.speechSynthesis && clean) {
      try {
        stopSpeech();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'id-ID';
        u.rate = 1.03;
        u.onstart = () => setState('speaking', { keepSpeaking: true });
        u.onend = () => { if (rig.state === 'speaking') setState('idle'); };
        u.onerror = () => { setState('speaking', { durationMs: estMs }); };
        window.speechSynthesis.speak(u);
        return;
      } catch { /* fallback to visual lip-sync */ }
    }
    setState('speaking', { durationMs: estMs });
  }

  function toggleVoice() {
    if (isDeafVisual() && !rig.voiceEnabled) {
      setState('idle', {
        caption: 'Mode Visual Tunarungu aktif. Nonaktifkan mode tersebut jika ingin suara otomatis.',
        autoRevertMs: 2600,
      });
      return false;
    }
    return setVoiceEnabled(!rig.voiceEnabled);
  }

  function toggleCompact() {
    rig.compact = !rig.compact;
    if (rig.els.stage) rig.els.stage.classList.toggle('is-compact', rig.compact);
    if (rig.els.collapseBtn) {
      rig.els.collapseBtn.textContent = rig.compact ? 'Luaskan' : 'Ringkas';
    }
  }

  function setOpen(isOpen) {
    rig.open = Boolean(isOpen);
    if (rig.open) {
      startLoop();
    } else {
      stopLoop();
      stopSpeech();
    }
  }

  function mount() {
    if (rig.mounted) return;
    const canvas = document.getElementById('avatar-stage-canvas');
    if (canvas) canvas.innerHTML = buildStageSvg();
    const fabSlot = document.getElementById('chat-fab-avatar');
    if (fabSlot) fabSlot.innerHTML = renderMiniPortrait();
    cacheEls();
    applyStateVisuals();

    window.addEventListener('pointermove', (e) => {
      if (!rig.open || isMotionReduced()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const stageRect = rig.els.stage?.getBoundingClientRect();
      const cx = stageRect ? stageRect.left + stageRect.width / 2 : vw - 180;
      const cy = stageRect ? stageRect.top + stageRect.height / 2 : vh - 360;
      rig.pointerX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(180, vw * 0.35)));
      rig.pointerY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(160, vh * 0.35)));
    }, { passive: true });

    const greetLines = [
      'Halo, ada tiket ULIN yang perlu dicek?',
      'Ketik kode seperti ULIN-0151 untuk pelacakan cepat.',
      'Saya siap membantu memantau stok logistik Samarinda.',
    ];
    let greetIdx = 0;
    const triggerWave = () => {
      const msg = greetLines[greetIdx % greetLines.length];
      greetIdx += 1;
      setState('wave', { caption: msg, autoRevertMs: 2200 });
    };

    if (rig.els.canvas) {
      rig.els.canvas.addEventListener('click', triggerWave);
      rig.els.canvas.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerWave(); }
      });
    }
    const waveBtn = document.getElementById('btn-avatar-wave');
    if (waveBtn) waveBtn.addEventListener('click', triggerWave);
    if (rig.els.voiceBtn) rig.els.voiceBtn.addEventListener('click', toggleVoice);
    if (rig.els.collapseBtn) rig.els.collapseBtn.addEventListener('click', toggleCompact);
    syncVoiceButton();
    if (isMotionReduced()) resetPose();

    rig.mounted = true;
  }

  window.UlinAvatar = {
    mount,
    setOpen,
    setState,
    speak,
    stopSpeech,
    toggleVoice,
    setVoiceEnabled,
    syncVoiceButton,
    setReducedMotion,
    isMotionReduced,
    isVoiceEnabled: () => rig.voiceEnabled,
    toggleCompact,
    renderMiniPortrait,
    getState: () => rig.state,
  };
})();
