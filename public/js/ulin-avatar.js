(() => {
  'use strict';

  // Exact landmarks measured from 480x820 full-body rig sheets (public/images/mascot/rig/rig-meta.json)
  const RIG = {
    w: 480,
    h: 820,
    neck: { x: 238, y: 170 },
    waist: { x: 238, y: 430 },
    leftEye:  { cx: 209.5, cy: 111.0, rx: 10.6, ry: 6.4 },
    rightEye: { cx: 249.5, cy: 110.0, rx: 12.2, ry: 7.0 },
    leftBrow: { x1: 198, y1: 95.5, cx: 208.5, cy: 92.8, x2: 218.5, y2: 95.0 },
    rightBrow:{ x1: 236.5, y1: 94.5, cx: 248.0, cy: 91.8, x2: 259.0, y2: 94.5 },
    mouth:    { cx: 230.5, cy: 144.0, w: 22.0 },
    leftCheek:  { cx: 196.5, cy: 127.0 },
    rightCheek: { cx: 260.5, cy: 126.0 },
    colors: {
      skin: '#e4b289',
      skinTop: '#ecc19c',
      ink: '#2b180e',
      lash: '#24140b',
      irisDark: '#3f200f',
      irisMid: '#8a522a',
      irisLight: '#cc8944',
      pupil: '#1d0e06',
      sclera: '#fffdf7',
      scleraShadow: '#e0d3c2',
      mouthIn: '#7e332d',
      tongue: '#cc7a72',
      blush: 'rgba(218, 114, 96, ',
    },
  };

  const ASSETS = {
    bodyLight: 'images/mascot/rig/body-light.png?v=1',
    bodyDark:  'images/mascot/rig/body-dark.png?v=1',
    headClean: 'images/mascot/rig/head-clean.png?v=1',
    hairBack:  'images/mascot/rig/hair-back.png?v=1',
    hairBangs: 'images/mascot/rig/hair-bangs.png?v=1',
    miniLight: 'images/mascot/sari-mini-light.png?v=1',
    miniDark:  'images/mascot/sari-mini-dark.png?v=1',
    fullLight: 'images/mascot/sari-full-light.png?v=1',
    fullDark:  'images/mascot/sari-full-dark.png?v=1',
  };

  const STATE_LABELS = {
    idle: 'Siaga',
    wave: 'Senang',
    happy: 'Senang',
    shy: 'Malu',
    angry: 'Marah',
    sad: 'Sedih',
    listening: 'Menyimak',
    thinking: 'Berpikir',
    speaking: 'Menjawab',
    alert: 'Waspada',
  };

  const DEFAULT_CAPTIONS = {
    idle: 'Posko Samarinda siap. Pilih ekspresi atau tanya tiket di bawah.',
    wave: 'Halo! Senang bisa membantu di Meja Bantu ULIN hari ini.',
    happy: 'Siap! Semuanya berjalan lancar dan tercatat rapi.',
    shy: 'E-eh, terima kasih banyak... saya hanya menjalankan tugas posko.',
    angry: 'Awas ya, laporan darurat tidak boleh ditunda tanpa alasan jelas!',
    sad: 'Ikut prihatin... semoga kondisi warga Samarinda lekas membaik.',
    listening: 'Saya menyimak catatan atau pertanyaan Anda.',
    thinking: 'Sebentar, saya periksa berkas dan stok posko dulu...',
    speaking: 'Berikut rangkuman terbaru dari catatan posko ULIN.',
    alert: 'Perhatian! Ada tiket prioritas tinggi atau stok posko menipis.',
  };

  // Smooth spring-interpolated anime expression parameter presets
  const EXPR_PARAMS = {
    idle:      { browLY: 0,  browLAng: 0,    browRY: 0,  browRAng: 0,    browCurve: 0,    eyeOpen: 1.0,  happyArc: 0, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: 0,     headY: 0,   mouthSmile: 0.45, mouthOpen: 0,    mouthW: 1.0,  blush: 0.14, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0 },
    happy:     { browLY: -3, browLAng: -0.1, browRY: -3, browRAng: 0.1,  browCurve: 2.2,  eyeOpen: 0.1,  happyArc: 1, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: -0.05, headY: -3,  mouthSmile: 1.0,  mouthOpen: 0.58, mouthW: 1.15, blush: 0.48, blushLines: 0, tears: 0, angerVein: 0, sparkles: 1 },
    wave:      { browLY: -3, browLAng: -0.1, browRY: -3, browRAng: 0.1,  browCurve: 2.2,  eyeOpen: 0.1,  happyArc: 1, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: -0.06, headY: -3,  mouthSmile: 1.0,  mouthOpen: 0.52, mouthW: 1.12, blush: 0.46, blushLines: 0, tears: 0, angerVein: 0, sparkles: 1 },
    shy:       { browLY: -1.5, browLAng: -0.22, browRY: -1.5, browRAng: 0.22, browCurve: 1.0, eyeOpen: 0.88, happyArc: 0, pupilScale: 1.04, gazeX: -3.2, gazeY: 1.2, headTilt: 0.10, headY: 2.5, mouthSmile: 0.35, mouthOpen: 0.08, mouthW: 0.72, blush: 0.82, blushLines: 1, tears: 0, angerVein: 0, sparkles: 0 },
    angry:     { browLY: 4.0, browLAng: 0.40, browRY: 4.0, browRAng: -0.40, browCurve: -1.2, eyeOpen: 0.76, happyArc: 0, pupilScale: 0.82, gazeX: 0,    gazeY: 0.4, headTilt: -0.03, headY: 2.0, mouthSmile: -0.9, mouthOpen: 0.42, mouthW: 0.92, blush: 0.28, blushLines: 0, tears: 0, angerVein: 1, sparkles: 0 },
    sad:       { browLY: -0.5, browLAng: -0.34, browRY: -0.5, browRAng: 0.34, browCurve: -0.5, eyeOpen: 0.74, happyArc: 0, pupilScale: 1.08, gazeX: 0.2,  gazeY: 2.2, headTilt: 0.06,  headY: 5.5, mouthSmile: -0.78, mouthOpen: 0.05, mouthW: 0.78, blush: 0.20, blushLines: 0, tears: 1, angerVein: 0, sparkles: 0 },
    thinking:  { browLY: -2.2, browLAng: -0.14, browRY: 1.0, browRAng: 0.08, browCurve: 1.0, eyeOpen: 0.94, happyArc: 0, pupilScale: 0.95, gazeX: 3.1,  gazeY: -2.0, headTilt: -0.09, headY: -1.0, mouthSmile: 0.05, mouthOpen: 0.02, mouthW: 0.68, blush: 0.12, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0 },
    listening: { browLY: -1.2, browLAng: -0.06, browRY: -1.2, browRAng: 0.06, browCurve: 1.2, eyeOpen: 1.04, happyArc: 0, pupilScale: 1.04, gazeX: 0,    gazeY: 0.6, headTilt: 0.05,  headY: 1.0, mouthSmile: 0.30, mouthOpen: 0.0,  mouthW: 0.88, blush: 0.18, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0 },
    alert:     { browLY: -3.5, browLAng: 0.18,  browRY: -3.5, browRAng: -0.18, browCurve: 0.5, eyeOpen: 1.18, happyArc: 0, pupilScale: 0.78, gazeX: 0,    gazeY: 0,    headTilt: 0,     headY: -2.0, mouthSmile: -0.35, mouthOpen: 0.22, mouthW: 0.76, blush: 0.10, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0 },
  };

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  const osReducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const rig = {
    mounted: false,
    loaded: false,
    open: false,
    compact: false,
    voiceEnabled: false,
    userReducedMotion: false,
    theme: getTheme(),
    state: 'idle',
    baseExpr: 'idle',
    speaking: false,
    speakUntil: 0,
    rafId: null,
    startTime: performance.now(),
    lastFrame: performance.now(),
    pointerX: 0,
    pointerY: 0,
    curPtrX: 0,
    curPtrY: 0,
    hairLagX: 0,
    hairLagY: 0,
    // Auto-blink state (organic single + double blink!)
    blinkAmount: 0,
    blinkPhase: 0, // 0=idle, 1=closing, 2=opening
    blinkTimer: 0,
    doubleBlinkPending: false,
    nextBlinkAt: performance.now() + 2100,
    // Live interpolated expression values
    cur: { ...EXPR_PARAMS.idle },
    mouthOpenLive: 0,
    mouthWidthLive: 1,
    revertTimer: null,
    imgs: {},
    canvases: [],
    els: {},
    themeObserver: null,
  };

  function isMotionReduced() {
    return osReducedMotion
      || rig.userReducedMotion
      || document.documentElement.getAttribute('data-a11y-motion') === 'reduce';
  }

  function isDeafVisual() {
    return document.documentElement.getAttribute('data-a11y-deaf') === 'true';
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function renderMiniPortrait() {
    const src = getTheme() === 'dark' ? ASSETS.miniDark : ASSETS.miniLight;
    return `<img src="${src}" alt="" class="av-mini-img" draggable="false" width="42" height="42">`;
  }

  function refreshMiniPortraits() {
    const src = getTheme() === 'dark' ? ASSETS.miniDark : ASSETS.miniLight;
    document.querySelectorAll('.av-mini-img').forEach((img) => {
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
  }

  function syncTheme() {
    const next = getTheme();
    const changed = next !== rig.theme;
    rig.theme = next;
    refreshMiniPortraits();
    if (changed && rig.mounted) {
      drawAll();
    }
  }

  function syncExprButtons() {
    const active = rig.baseExpr === 'wave' ? 'happy' : rig.baseExpr;
    document.querySelectorAll('[data-sari-expr]').forEach((btn) => {
      const on = btn.getAttribute('data-sari-expr') === active;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function applyStateVisuals() {
    const displayKey = rig.speaking ? 'speaking' : rig.baseExpr;
    const stage = rig.els.stage;
    if (stage) {
      stage.className = `avatar-stage state-${displayKey}${rig.compact ? ' is-compact' : ''}`;
    }
    const dock = rig.els.dock;
    if (dock) {
      dock.classList.toggle('is-compact', rig.compact);
      dock.dataset.expr = rig.baseExpr;
    }
    if (rig.els.statusText) {
      rig.els.statusText.textContent = rig.speaking
        ? `${STATE_LABELS.speaking}`
        : (STATE_LABELS[rig.baseExpr] || 'Siaga');
    }
    syncExprButtons();
  }

  function setExpression(expr, opts = {}) {
    if (!EXPR_PARAMS[expr]) expr = 'idle';
    clearTimeout(rig.revertTimer);
    rig.baseExpr = expr;
    rig.state = rig.speaking ? 'speaking' : expr;
    applyStateVisuals();
    if (rig.els.caption) {
      rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS[expr] || DEFAULT_CAPTIONS.idle;
    }
    if (opts.autoRevertMs && opts.autoRevertMs > 0) {
      rig.revertTimer = setTimeout(() => {
        if (!rig.speaking && rig.baseExpr === expr) setExpression('idle');
      }, opts.autoRevertMs);
    }
    if (isMotionReduced()) {
      rig.cur = { ...EXPR_PARAMS[rig.baseExpr] };
      rig.blinkAmount = 0;
      rig.mouthOpenLive = rig.cur.mouthOpen;
      drawAll();
    }
  }

  function setState(next, opts = {}) {
    if (!STATE_LABELS[next]) next = 'idle';
    clearTimeout(rig.revertTimer);

    if (next === 'speaking') {
      rig.speaking = true;
      rig.state = 'speaking';
      if (opts.baseExpr && EXPR_PARAMS[opts.baseExpr]) {
        rig.baseExpr = opts.baseExpr;
      }
      applyStateVisuals();
      if (rig.els.caption) {
        rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS.speaking;
      }
      if (!opts.keepSpeaking) {
        const dur = opts.durationMs || 2800;
        rig.speakUntil = performance.now() + dur;
        rig.revertTimer = setTimeout(() => {
          rig.speaking = false;
          rig.state = rig.baseExpr;
          applyStateVisuals();
          if (rig.els.caption) {
            rig.els.caption.textContent = DEFAULT_CAPTIONS[rig.baseExpr] || DEFAULT_CAPTIONS.idle;
          }
          if (isMotionReduced()) drawAll();
        }, dur);
      }
      return;
    }

    rig.speaking = false;
    rig.state = next;
    rig.baseExpr = EXPR_PARAMS[next] ? next : 'idle';
    applyStateVisuals();
    if (rig.els.caption) {
      rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS[next] || DEFAULT_CAPTIONS.idle;
    }
    if (opts.autoRevertMs && opts.autoRevertMs > 0) {
      rig.revertTimer = setTimeout(() => {
        if (!rig.speaking && rig.baseExpr === next) setState('idle');
      }, opts.autoRevertMs);
    } else if (next === 'wave') {
      rig.revertTimer = setTimeout(() => {
        if (!rig.speaking && rig.baseExpr === 'wave') setState('idle');
      }, 2400);
    }
    if (isMotionReduced()) {
      rig.cur = { ...EXPR_PARAMS[rig.baseExpr] };
      rig.mouthOpenLive = rig.cur.mouthOpen;
      drawAll();
    }
  }

  // =========================================================================
  // 60FPS ANIME FACE & PHYSICS RENDERER (Zero White Flash, Single-Pass Canvas)
  // =========================================================================
  function drawAnimeEye(ctx, eye, isRight, p, blink, gazeX, gazeY) {
    const open = Math.max(0, Math.min(1.22, p.eyeOpen * (1 - blink)));

    ctx.save();
    ctx.translate(eye.cx, eye.cy);

    // 1. Happy smiling crescent arc (wave / happy)
    if (p.happyArc > 0.55) {
      ctx.strokeStyle = RIG.colors.lash;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-eye.rx * 0.92, eye.ry * 0.25);
      ctx.quadraticCurveTo(0, -eye.ry * 1.15, eye.rx * 0.92, eye.ry * 0.25);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 2. Closed eyelid blink line
    if (open < 0.14) {
      ctx.strokeStyle = RIG.colors.lash;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-eye.rx * 0.92, eye.ry * 0.12);
      ctx.quadraticCurveTo(0, eye.ry * 0.62, eye.rx * 0.92, eye.ry * 0.08);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const ryOpen = eye.ry * Math.min(1.15, open);
    // Clip mask for sclera + tracking iris
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-eye.rx, 0);
    ctx.bezierCurveTo(-eye.rx * 0.85, -ryOpen * 1.15, eye.rx * 0.85, -ryOpen * 1.15, eye.rx, 0);
    ctx.bezierCurveTo(eye.rx * 0.85, ryOpen * 1.18, -eye.rx * 0.85, ryOpen * 1.18, -eye.rx, 0);
    ctx.closePath();
    ctx.fillStyle = RIG.colors.sclera;
    ctx.fill();
    ctx.clip();

    // Soft upper sclera shadow
    ctx.fillStyle = RIG.colors.scleraShadow;
    ctx.fillRect(-eye.rx - 2, -ryOpen - 2, eye.rx * 2 + 4, ryOpen * 0.56);

    // Tracking layered amber Kayu Ulin iris
    const ix = gazeX;
    const iy = gazeY * 0.65;
    const irx = eye.rx * 0.54 * p.pupilScale;
    const iry = eye.ry * 0.88 * p.pupilScale;

    ctx.beginPath();
    ctx.ellipse(ix, iy, irx, iry, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.irisDark;
    ctx.fill();

    // Mid iris ring
    ctx.beginPath();
    ctx.ellipse(ix, iy + iry * 0.12, irx * 0.86, iry * 0.78, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.irisMid;
    ctx.fill();

    // Lower warm amber crescent
    ctx.beginPath();
    ctx.ellipse(ix, iy + iry * 0.36, irx * 0.72, iry * 0.42, 0, 0, Math.PI);
    ctx.fillStyle = RIG.colors.irisLight;
    ctx.fill();

    // Pupil
    ctx.beginPath();
    ctx.ellipse(ix, iy + 0.2, irx * 0.46, iry * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.pupil;
    ctx.fill();

    // Dual crisp paper-white catchlights (tiny editorial style, NOT galaxy slop!)
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(ix + irx * 0.42, iy - iry * 0.36, Math.max(1.1, irx * 0.24), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix - irx * 0.36, iy + iry * 0.38, Math.max(0.7, irx * 0.12), 0, Math.PI * 2);
    ctx.fill();

    // Glistening tear highlights in Sad expression
    if (p.tears > 0.25) {
      ctx.globalAlpha = Math.min(1, p.tears);
      ctx.fillStyle = 'rgba(235, 246, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, eye.ry * 0.62, eye.rx * 0.62, eye.ry * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore(); // end eye clip

    // Dark upper lash anchor + slight outer wing
    ctx.strokeStyle = RIG.colors.lash;
    ctx.lineWidth = isRight ? 2.8 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(isRight ? -eye.rx * 1.02 : -eye.rx * 1.12, 0.3);
    ctx.bezierCurveTo(-eye.rx * 0.72, -ryOpen * 1.24, eye.rx * 0.72, -ryOpen * 1.24, isRight ? eye.rx * 1.14 : eye.rx * 0.98, -0.4);
    ctx.stroke();

    // Subtle delicate lower lid curve
    ctx.strokeStyle = 'rgba(43, 24, 14, 0.42)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-eye.rx * 0.62, ryOpen * 0.88);
    ctx.quadraticCurveTo(0, ryOpen * 1.08, eye.rx * 0.62, ryOpen * 0.86);
    ctx.stroke();

    // Subtle eyelid crease above upper lash
    ctx.strokeStyle = 'rgba(130, 82, 54, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-eye.rx * 0.66, -ryOpen * 1.35);
    ctx.quadraticCurveTo(0, -ryOpen * 1.65, eye.rx * 0.66, -ryOpen * 1.32);
    ctx.stroke();

    // Optional small teardrop rolling from outer corner when Sad
    if (p.tears > 0.45 && isRight) {
      const dropY = ryOpen * 0.9 + ((performance.now() * 0.015) % 8);
      ctx.fillStyle = 'rgba(186, 224, 248, 0.82)';
      ctx.beginPath();
      ctx.arc(eye.rx * 0.72, dropY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBrow(ctx, b, dy, angle, curve) {
    const midX = (b.x1 + b.x2) / 2;
    const midY = (b.y1 + b.y2) / 2;
    ctx.save();
    ctx.translate(midX, midY + dy);
    ctx.rotate(angle);
    ctx.strokeStyle = '#382115';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1 - midX, b.y1 - midY);
    ctx.quadraticCurveTo(b.cx - midX, b.cy - midY - curve, b.x2 - midX, b.y2 - midY);
    ctx.stroke();
    ctx.restore();
  }

  function drawMouth(ctx, p, openAmt, widthScale) {
    const m = RIG.mouth;
    const hw = (m.w * 0.5) * widthScale;
    const smile = p.mouthSmile * 5.2;
    const open = Math.max(0, Math.min(1, openAmt));

    ctx.save();
    ctx.translate(m.cx, m.cy);

    if (open > 0.1) {
      const oh = 2.2 + open * 8.2;
      ctx.beginPath();
      if (p.mouthSmile >= -0.25) {
        // Warm speaking / happy mouth
        ctx.moveTo(-hw, -smile * 0.25);
        ctx.quadraticCurveTo(0, -smile * 0.12 + 0.6, hw, -smile * 0.25);
        ctx.quadraticCurveTo(hw * 0.82, oh + smile * 0.16, 0, oh + smile * 0.26);
        ctx.quadraticCurveTo(-hw * 0.82, oh + smile * 0.16, -hw, -smile * 0.25);
      } else {
        // Angry / tense open frown
        ctx.moveTo(-hw, 2.2);
        ctx.quadraticCurveTo(0, -2.5, hw, 2.2);
        ctx.quadraticCurveTo(hw * 0.7, oh * 0.9, 0, oh * 0.75);
        ctx.quadraticCurveTo(-hw * 0.7, oh * 0.9, -hw, 2.2);
      }
      ctx.closePath();
      ctx.fillStyle = RIG.colors.mouthIn;
      ctx.fill();

      // Matte tongue inside lower half
      ctx.save();
      ctx.clip();
      ctx.fillStyle = RIG.colors.tongue;
      ctx.beginPath();
      ctx.ellipse(0, oh + 0.5, hw * 0.7, oh * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      if (open > 0.26 && p.mouthSmile > 0.1) {
        ctx.fillStyle = '#fffaf2';
        ctx.fillRect(-hw * 0.78, -4, hw * 1.56, 5.2);
      }
      ctx.restore();

      ctx.strokeStyle = '#6c3224';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      // Closed expressive mouth curve
      ctx.strokeStyle = '#6c3224';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.85, -smile * 0.18);
      ctx.quadraticCurveTo(0, smile, hw * 0.85, -smile * 0.18);
      ctx.stroke();
    }

    // Subtle soft lower lip tint
    ctx.strokeStyle = 'rgba(182, 108, 88, 0.35)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.35, 3.6 + open * 6.5);
    ctx.quadraticCurveTo(0, 4.9 + open * 6.5, hw * 0.35, 3.6 + open * 6.5);
    ctx.stroke();

    ctx.restore();
  }

  function drawAnimeFx(ctx, p, t) {
    // Soft cheek blush & anime diagonal shy lines (////)
    if (p.blush > 0.12) {
      for (const ch of [RIG.leftCheek, RIG.rightCheek]) {
        const g = ctx.createRadialGradient(ch.cx, ch.cy, 1, ch.cx, ch.cy, 16);
        g.addColorStop(0, `${RIG.colors.blush}${Math.min(0.62, p.blush * 0.58).toFixed(2)})`);
        g.addColorStop(1, `${RIG.colors.blush}0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(ch.cx, ch.cy, 16, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (p.blushLines > 0.2) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, p.blushLines);
      ctx.strokeStyle = '#c85e50';
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      for (const ch of [RIG.leftCheek, RIG.rightCheek]) {
        for (let i = -1; i <= 1; i++) {
          const ox = i * 5.2;
          ctx.beginPath();
          ctx.moveTo(ch.cx + ox - 2, ch.cy + 3.5);
          ctx.lineTo(ch.cx + ox + 2, ch.cy - 3.5);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Subtle anime cross-vein anger mark at temple
    if (p.angerVein > 0.2) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.angerVein);
      ctx.translate(278, 72);
      const pulse = 1 + Math.sin(t * 9) * 0.12;
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = '#a82a23';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(sx * 2.5, sy * 7.5);
        ctx.quadraticCurveTo(sx * 2.2, sy * 2.2, sx * 7.5, sy * 2.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Restrained warm golden sparkle accents for happy/wave
    if (p.sparkles > 0.2) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.95, p.sparkles);
      ctx.fillStyle = '#e0a13a';
      const drawStar = (x, y, s) => {
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.quadraticCurveTo(x, y, x + s, y);
        ctx.quadraticCurveTo(x, y, x, y + s);
        ctx.quadraticCurveTo(x, y, x - s, y);
        ctx.quadraticCurveTo(x, y, x, y - s);
        ctx.fill();
      };
      drawStar(166, 66, 6 + Math.sin(t * 5) * 1.4);
      drawStar(316, 78, 4.8 + Math.cos(t * 6) * 1.2);
      ctx.restore();
    }
  }

  function renderToCanvas(canvas, t) {
    if (!canvas || !rig.loaded) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Fit full 480x820 character cleanly with ZERO clipping anchored at bottom center
    const fitScale = Math.min(rect.width / RIG.w, rect.height / RIG.h);
    const drawX = (rect.width - RIG.w * fitScale) / 2;
    const drawY = rect.height - RIG.h * fitScale;

    const bodyImg = rig.theme === 'dark' ? rig.imgs.bodyDark : rig.imgs.bodyLight;
    const p = rig.cur;
    const reduced = isMotionReduced();

    // Subtle organic breathing, joyful bounce, or angry micro-shake
    const breathY = reduced ? 0 : Math.sin(t * 1.65) * 2.2;
    const joyY = (p.happyArc > 0.5 && !reduced) ? -Math.abs(Math.sin(t * 5.2)) * 4.5 : 0;
    const angryShakeX = (p.angerVein > 0.5 && !reduced) ? Math.sin(t * 28) * 1.4 : 0;
    const swayRot = reduced ? 0 : Math.sin(t * 0.85) * 0.008 + rig.curPtrX * 0.012;

    ctx.save();
    ctx.translate(drawX + angryShakeX, drawY);
    ctx.scale(fitScale, fitScale);

    // Subtle hip/root sway anchored at bottom feet
    ctx.translate(RIG.waist.x, RIG.h - 14);
    ctx.rotate(swayRot);
    ctx.translate(-RIG.waist.x, -(RIG.h - 14));

    // 1. Hair Back (behind shoulders, spring-lagged independent sway!)
    if (rig.imgs.hairBack) {
      ctx.save();
      const backLagX = reduced ? 0 : (-rig.hairLagX * 4.2 + Math.sin(t * 1.4) * 1.4);
      const backRot = reduced ? 0 : (-rig.hairLagX * 0.025 + Math.sin(t * 1.1) * 0.012);
      ctx.translate(RIG.neck.x + backLagX, RIG.neck.y - 36 + breathY * 0.6 + joyY);
      ctx.rotate(backRot);
      ctx.drawImage(rig.imgs.hairBack, -RIG.neck.x, -(RIG.neck.y - 36));
      ctx.restore();
    }

    // 2. Full-Body Uniform Layer (Light Day Vest <-> Dark Night-Duty Jacket!)
    if (bodyImg) {
      ctx.save();
      ctx.translate(0, breathY * 0.55 + joyY * 0.7);
      ctx.drawImage(bodyImg, 0, 0);
      ctx.restore();
    }

    // 3. Head Bone (pivoting smoothly at neck!)
    const headRot = (reduced ? 0 : rig.curPtrX * 0.055) + p.headTilt + (rig.speaking && !reduced ? Math.sin(t * 7.2) * 0.014 : 0);
    const headY = p.headY + breathY + joyY + (rig.speaking && !reduced ? Math.sin(t * 8.4) * 0.9 : 0);

    ctx.save();
    ctx.translate(RIG.neck.x, RIG.neck.y + headY);
    ctx.rotate(headRot);
    ctx.translate(-RIG.neck.x, -RIG.neck.y);

    // 3a. Clean base head texture (always 100% opaque -> ZERO white flash!)
    if (rig.imgs.headClean) {
      ctx.drawImage(rig.imgs.headClean, 0, 0);
    }

    // 3b. Dynamic blush, shy lines, sparkles, anger vein
    drawAnimeFx(ctx, p, t);

    // 3c. Dynamic eyes with cursor tracking + organic auto-blink
    const gazeX = p.gazeX + (reduced ? 0 : rig.curPtrX * 2.8);
    const gazeY = p.gazeY + (reduced ? 0 : rig.curPtrY * 1.8);
    drawAnimeEye(ctx, RIG.leftEye, false, p, rig.blinkAmount, gazeX, gazeY);
    drawAnimeEye(ctx, RIG.rightEye, true, p, rig.blinkAmount, gazeX, gazeY);

    // 3d. Independent expressive eyebrows (underneath hair bangs!)
    drawBrow(ctx, RIG.leftBrow, p.browLY, p.browLAng, p.browCurve);
    drawBrow(ctx, RIG.rightBrow, p.browRY, p.browRAng, p.browCurve);

    // 3e. Layered foreground bangs (independent spring-lag!)
    if (rig.imgs.hairBangs) {
      ctx.save();
      const bangShiftX = reduced ? 0 : (rig.hairLagX * 2.1 + Math.sin(t * 1.8) * 0.65);
      const bangShiftY = reduced ? 0 : Math.sin(t * 1.65 - 0.5) * 0.45;
      ctx.translate(bangShiftX, bangShiftY);
      ctx.drawImage(rig.imgs.hairBangs, 0, 0);
      ctx.restore();
    }

    // 3f. Zero-flash 60fps vowel lip-sync mouth
    drawMouth(ctx, p, rig.mouthOpenLive, rig.mouthWidthLive);

    ctx.restore(); // end head bone
    ctx.restore(); // end root
  }

  function drawAll() {
    const t = (performance.now() - rig.startTime) / 1000;
    rig.canvases.forEach((c) => renderToCanvas(c, t));
  }

  function updateBlink(now, dt) {
    if (rig.cur.happyArc > 0.5 || isMotionReduced()) {
      rig.blinkAmount = 0;
      rig.blinkPhase = 0;
      return;
    }
    if (rig.blinkPhase === 0) {
      if (now >= rig.nextBlinkAt) {
        rig.blinkPhase = 1;
        rig.blinkTimer = 0;
      }
    } else if (rig.blinkPhase === 1) {
      rig.blinkTimer += dt;
      rig.blinkAmount = Math.min(1, rig.blinkTimer / 0.068);
      if (rig.blinkAmount >= 1) {
        rig.blinkPhase = 2;
        rig.blinkTimer = 0;
      }
    } else if (rig.blinkPhase === 2) {
      rig.blinkTimer += dt;
      rig.blinkAmount = Math.max(0, 1 - rig.blinkTimer / 0.088);
      if (rig.blinkAmount <= 0) {
        rig.blinkPhase = 0;
        if (rig.doubleBlinkPending) {
          rig.doubleBlinkPending = false;
          rig.nextBlinkAt = now + 115;
        } else {
          rig.doubleBlinkPending = Math.random() < 0.24;
          rig.nextBlinkAt = now + 2400 + Math.random() * 2700;
        }
      }
    }
  }

  function tick(now) {
    if (!rig.open || isMotionReduced()) {
      rig.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - rig.lastFrame) / 1000));
    rig.lastFrame = now;
    const t = (now - rig.startTime) / 1000;

    // Smooth pointer & spring-lagged hair physics
    const smooth = 1 - Math.exp(-8.5 * dt);
    const hairSmooth = 1 - Math.exp(-5.0 * dt);
    rig.curPtrX = lerp(rig.curPtrX, rig.pointerX, smooth);
    rig.curPtrY = lerp(rig.curPtrY, rig.pointerY, smooth);
    rig.hairLagX = lerp(rig.hairLagX, rig.curPtrX, hairSmooth);
    rig.hairLagY = lerp(rig.hairLagY, rig.curPtrY, hairSmooth);

    // Smooth expression interpolation
    const target = EXPR_PARAMS[rig.baseExpr] || EXPR_PARAMS.idle;
    const exprSmooth = 1 - Math.exp(-10.0 * dt);
    for (const k of Object.keys(target)) {
      rig.cur[k] = lerp(rig.cur[k], target[k], exprSmooth);
    }

    // Organic vowel lip-sync (A/I/U/E/O cadence) when speaking — ZERO white flash!
    if (rig.speaking || now < rig.speakUntil) {
      const syllable = Math.max(0, Math.sin(t * 14.5) * 0.58 + Math.sin(t * 8.2) * 0.36 + 0.16);
      rig.mouthOpenLive = lerp(rig.mouthOpenLive, Math.min(1, syllable), 1 - Math.exp(-18 * dt));
      rig.mouthWidthLive = lerp(rig.mouthWidthLive, 0.85 + Math.sin(t * 6.5) * 0.22, 1 - Math.exp(-14 * dt));
    } else {
      rig.mouthOpenLive = lerp(rig.mouthOpenLive, rig.cur.mouthOpen, exprSmooth);
      rig.mouthWidthLive = lerp(rig.mouthWidthLive, rig.cur.mouthW, exprSmooth);
    }

    // Auto-blink engine
    updateBlink(now, dt);

    // Render all mounted canvases (desktop full-body dock + mobile stage)
    rig.canvases.forEach((c) => renderToCanvas(c, t));

    rig.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (isMotionReduced() || rig.rafId !== null || !rig.open) return;
    rig.lastFrame = performance.now();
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
      rig.blinkAmount = 0;
      rig.cur = { ...EXPR_PARAMS[rig.baseExpr] };
      rig.mouthOpenLive = rig.cur.mouthOpen;
      drawAll();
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

  function speak(rawText, opts = {}) {
    const clean = String(rawText || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/•/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 320);

    const estMs = Math.min(5400, Math.max(1900, clean.length * 42));
    if (rig.voiceEnabled && !isDeafVisual() && window.speechSynthesis && clean) {
      try {
        stopSpeech();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'id-ID';
        u.rate = 1.02;
        u.onstart = () => setState('speaking', { keepSpeaking: true, baseExpr: opts.baseExpr });
        u.onend = () => {
          rig.speaking = false;
          rig.state = rig.baseExpr;
          applyStateVisuals();
          if (isMotionReduced()) drawAll();
        };
        u.onerror = () => { setState('speaking', { durationMs: estMs, baseExpr: opts.baseExpr }); };
        window.speechSynthesis.speak(u);
        return;
      } catch { /* fallback to visual lip-sync */ }
    }
    setState('speaking', { durationMs: estMs, baseExpr: opts.baseExpr });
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
    applyStateVisuals();
    if (rig.els.collapseBtn) {
      rig.els.collapseBtn.textContent = rig.compact ? 'Luaskan' : 'Ringkas';
    }
  }

  function setOpen(isOpen) {
    rig.open = Boolean(isOpen);
    if (rig.els.dock) {
      rig.els.dock.hidden = !rig.open;
    }
    if (rig.open) {
      syncTheme();
      drawAll();
      startLoop();
    } else {
      stopLoop();
      stopSpeech();
    }
  }

  async function preloadAssets() {
    const entries = await Promise.all(
      Object.entries(ASSETS).map(async ([k, src]) => [k, await loadImage(src)])
    );
    entries.forEach(([k, im]) => { rig.imgs[k] = im; });
    rig.loaded = Boolean(rig.imgs.bodyLight && rig.imgs.headClean);
    drawAll();
  }

  function mountCanvases() {
    rig.canvases = [];
    const dockCanvas = document.getElementById('sari-fullbody-canvas');
    if (dockCanvas) rig.canvases.push(dockCanvas);

    const stageSlot = document.getElementById('avatar-stage-canvas');
    if (stageSlot) {
      stageSlot.innerHTML = '<canvas id="sari-mobile-canvas" class="sari-rig-canvas" aria-label="Ilustrasi full-body Sari petugas Meja Bantu ULIN"></canvas>';
      const mc = document.getElementById('sari-mobile-canvas');
      if (mc) rig.canvases.push(mc);
    }

    const fabSlot = document.getElementById('chat-fab-avatar');
    if (fabSlot) fabSlot.innerHTML = renderMiniPortrait();
  }

  function mount() {
    if (rig.mounted) return;
    mountCanvases();

    rig.els = {
      dock: document.getElementById('sari-fullbody-dock'),
      stage: document.getElementById('avatar-stage'),
      canvasSlot: document.getElementById('avatar-stage-canvas'),
      statusText: document.getElementById('avatar-status-text'),
      caption: document.getElementById('avatar-caption'),
      voiceBtn: document.getElementById('btn-avatar-voice'),
      collapseBtn: document.getElementById('btn-avatar-collapse'),
    };

    // Track pointer smoothly for Live2D eye/head/hair parallax
    window.addEventListener('pointermove', (e) => {
      if (!rig.open || isMotionReduced()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const refEl = (rig.els.dock && rig.els.dock.offsetParent) ? rig.els.dock : rig.els.stage;
      const rect = refEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : vw - 360;
      const cy = rect ? rect.top + rect.height * 0.25 : vh - 400;
      rig.pointerX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(180, vw * 0.32)));
      rig.pointerY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(180, vh * 0.35)));
    }, { passive: true });

    // Watch <html data-theme> so Sari instantly swaps Day <-> Night uniform!
    rig.themeObserver = new MutationObserver(() => syncTheme());
    rig.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Interactive clicks on standee / Sapa button
    const greetCycle = ['happy', 'shy', 'thinking', 'idle'];
    let greetIdx = 0;
    const onInteract = () => {
      const expr = greetCycle[greetIdx % greetCycle.length];
      greetIdx += 1;
      setExpression(expr, { autoRevertMs: expr === 'idle' ? 0 : 2800 });
    };
    const dockEl = document.getElementById('sari-fullbody-dock');
    if (dockEl) dockEl.addEventListener('click', onInteract);
    if (rig.els.canvasSlot) {
      rig.els.canvasSlot.addEventListener('click', onInteract);
      rig.els.canvasSlot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInteract(); }
      });
    }
    const waveBtn = document.getElementById('btn-avatar-wave');
    if (waveBtn) waveBtn.addEventListener('click', () => setExpression('happy', { autoRevertMs: 2600 }));

    // Anime Expression Picker buttons
    document.querySelectorAll('[data-sari-expr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expr = btn.getAttribute('data-sari-expr');
        setExpression(expr);
      });
    });

    if (rig.els.voiceBtn) rig.els.voiceBtn.addEventListener('click', toggleVoice);
    if (rig.els.collapseBtn) rig.els.collapseBtn.addEventListener('click', toggleCompact);
    window.addEventListener('resize', () => { if (rig.open) drawAll(); }, { passive: true });

    syncVoiceButton();
    applyStateVisuals();
    preloadAssets();
    rig.mounted = true;
  }

  window.UlinAvatar = {
    mount,
    setOpen,
    setState,
    setExpression,
    syncTheme,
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
    getExpression: () => rig.baseExpr,
    getBlinkAmount: () => rig.blinkAmount,
  };
})();
