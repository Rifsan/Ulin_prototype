(() => {
  'use strict';

  // Exact face landmarks on the 480x820 rest texture (locked 100% rigid to Blender Head bone!)
  const RIG = {
    w: 480,
    h: 820,
    leftEye:  { cx: 209.5, cy: 111.0, rx: 10.6, ry: 6.4 },
    rightEye: { cx: 249.5, cy: 110.0, rx: 12.2, ry: 7.0 },
    leftBrow: { x1: 198, y1: 95.5, cx: 208.5, cy: 92.8, x2: 218.5, y2: 95.0 },
    rightBrow:{ x1: 236.5, y1: 94.5, cx: 248.0, cy: 91.8, x2: 259.0, y2: 94.5 },
    mouth:    { cx: 230.5, cy: 144.0, w: 22.0 },
    leftCheek:  { cx: 196.5, cy: 127.0 },
    rightCheek: { cx: 260.5, cy: 126.0 },
    colors: {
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
    rigJson:   'images/mascot/rig/sari-mesh-rig.json?v=4',
    texLight:  'images/mascot/rig/sari-atlas-light.png?v=4',
    texDark:   'images/mascot/rig/sari-atlas-dark.png?v=4',
    hairBangs: 'images/mascot/rig/hair-bangs.png?v=4',
    handLRel:  'images/mascot/rig/hand-L-relaxed.png?v=4',
    handRRel:  'images/mascot/rig/hand-R-relaxed.png?v=4',
    miniLight: 'images/mascot/sari-mini-light.png?v=4',
    miniDark:  'images/mascot/sari-mini-dark.png?v=4',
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
    idle: 'Posko Samarinda siap. Tulis kode tiket atau tanyakan layanan di bawah.',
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

  // Anatomically researched human arm poses (ua=UpperArm, fa=Forearm, hd=Hand; rad 2D screen, +=CW, -=CCW)
  // faScaleL/R simulate subtle perspective foreshortening when forearms bend forward/inward!
  const EXPR_PARAMS = {
    idle:      { browLY: 0,    browLAng: 0,     browRY: 0,    browRAng: 0,     browCurve: 0,    eyeOpen: 1.0,  happyArc: 0, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: 0,     neckTilt: 0,     headY: 0,    mouthSmile: 0.45, mouthOpen: 0,    mouthW: 1.0,  blush: 0.14, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0, uaL:  0.02, faL: -0.04, hdL:  0.00, faScaleL: 1.00, uaR: -0.02, faR:  0.04, hdR:  0.00, faScaleR: 1.00 },
    happy:     { browLY: -3,   browLAng: -0.1,  browRY: -3,   browRAng: 0.1,   browCurve: 2.2,  eyeOpen: 0.1,  happyArc: 1, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: -0.05, neckTilt: -0.03, headY: -2.5, mouthSmile: 1.0,  mouthOpen: 0.56, mouthW: 1.15, blush: 0.48, blushLines: 0, tears: 0, angerVein: 0, sparkles: 1, uaL:  0.08, faL: -0.14, hdL:  0.04, faScaleL: 1.00, uaR: -0.58, faR: -2.12, hdR:  0.00, faScaleR: 0.90 },
    wave:      { browLY: -3,   browLAng: -0.1,  browRY: -3,   browRAng: 0.1,   browCurve: 2.2,  eyeOpen: 0.1,  happyArc: 1, pupilScale: 1.0,  gazeX: 0,    gazeY: 0,    headTilt: -0.06, neckTilt: -0.03, headY: -2.5, mouthSmile: 1.0,  mouthOpen: 0.52, mouthW: 1.12, blush: 0.46, blushLines: 0, tears: 0, angerVein: 0, sparkles: 1, uaL:  0.08, faL: -0.14, hdL:  0.04, faScaleL: 1.00, uaR: -0.58, faR: -2.12, hdR:  0.00, faScaleR: 0.90 },
    shy:       { browLY: -1.5, browLAng: -0.22, browRY: -1.5, browRAng: 0.22,  browCurve: 1.0,  eyeOpen: 0.88, happyArc: 0, pupilScale: 1.04, gazeX: -3.2, gazeY: 1.2,  headTilt: 0.08,  neckTilt: 0.05,  headY: 2.2,  mouthSmile: 0.35, mouthOpen: 0.08, mouthW: 0.72, blush: 0.82, blushLines: 1, tears: 0, angerVein: 0, sparkles: 0, uaL:  0.08, faL: -0.76, hdL: -0.12, faScaleL: 0.92, uaR: -0.08, faR:  0.76, hdR:  0.12, faScaleR: 0.92 },
    angry:     { browLY: 4.0,  browLAng: 0.40,  browRY: 4.0,  browRAng: -0.40, browCurve: -1.2, eyeOpen: 0.76, happyArc: 0, pupilScale: 0.82, gazeX: 0,    gazeY: 0.4,  headTilt: -0.03, neckTilt: -0.02, headY: 2.0,  mouthSmile: -0.9, mouthOpen: 0.42, mouthW: 0.92, blush: 0.28, blushLines: 0, tears: 0, angerVein: 1, sparkles: 0, uaL:  0.44, faL: -1.06, hdL:  0.15, faScaleL: 0.90, uaR: -0.44, faR:  1.06, hdR: -0.15, faScaleR: 0.90 },
    sad:       { browLY: -0.5, browLAng: -0.34, browRY: -0.5, browRAng: 0.34,  browCurve: -0.5, eyeOpen: 0.74, happyArc: 0, pupilScale: 1.08, gazeX: 0.2,  gazeY: 2.2,  headTilt: 0.05,  neckTilt: 0.04,  headY: 4.8,  mouthSmile: -0.78,mouthOpen: 0.05, mouthW: 0.78, blush: 0.20, blushLines: 0, tears: 1, angerVein: 0, sparkles: 0, uaL: -0.02, faL: -0.06, hdL:  0.06, faScaleL: 1.00, uaR:  0.02, faR:  0.06, hdR: -0.06, faScaleR: 1.00 },
    thinking:  { browLY: -2.2, browLAng: -0.14, browRY: 1.0,  browRAng: 0.08,  browCurve: 1.0,  eyeOpen: 0.94, happyArc: 0, pupilScale: 0.95, gazeX: 3.1,  gazeY: -2.0, headTilt: -0.07, neckTilt: -0.04, headY: -1.0, mouthSmile: 0.05, mouthOpen: 0.02, mouthW: 0.68, blush: 0.12, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0, uaL:  0.08, faL: -0.82, hdL:  0.10, faScaleL: 0.92, uaR:  0.04, faR:  2.42, hdR: -0.18, faScaleR: 0.88 },
    listening: { browLY: -1.2, browLAng: -0.06, browRY: -1.2, browRAng: 0.06,  browCurve: 1.2,  eyeOpen: 1.04, happyArc: 0, pupilScale: 1.04, gazeX: 0,    gazeY: 0.6,  headTilt: 0.04,  neckTilt: 0.02,  headY: 1.0,  mouthSmile: 0.30, mouthOpen: 0.0,  mouthW: 0.88, blush: 0.18, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0, uaL:  0.07, faL: -0.22, hdL:  0.02, faScaleL: 0.98, uaR: -0.07, faR:  0.22, hdR: -0.02, faScaleR: 0.98 },
    alert:     { browLY: -3.5, browLAng: 0.18,  browRY: -3.5, browRAng: -0.18, browCurve: 0.5,  eyeOpen: 1.18, happyArc: 0, pupilScale: 0.78, gazeX: 0,    gazeY: 0,    headTilt: 0,     neckTilt: 0,     headY: -1.5, mouthSmile: -0.35,mouthOpen: 0.22, mouthW: 0.76, blush: 0.10, blushLines: 0, tears: 0, angerVein: 0, sparkles: 0, uaL:  0.14, faL: -0.34, hdL: -0.06, faScaleL: 0.96, uaR: -0.26, faR:  2.86, hdR: -0.22, faScaleR: 0.86 },
  };

  // Pose-specific hand shapes locked rigidly to Blender Hand_L / Hand_R world matrices
  const HAND_POSES = {
    idle:      { L: 'relaxed',  R: 'relaxed' },
    happy:     { L: 'relaxed',  R: 'open_palm' },
    wave:      { L: 'relaxed',  R: 'open_palm' },
    shy:       { L: 'shy_curl', R: 'shy_curl' },
    angry:     { L: 'fist',     R: 'fist' },
    sad:       { L: 'relaxed',  R: 'relaxed' },
    thinking:  { L: 'relaxed',  R: 'chin_think' },
    listening: { L: 'relaxed',  R: 'relaxed' },
    alert:     { L: 'fist',     R: 'ht_grip' },
  };

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  // 2D affine matrix helper: [a, c, tx, b, d, ty] -> x' = a*x + c*y + tx, y' = b*x + d*y + ty
  function matMul(m1, m2) {
    return [
      m1[0]*m2[0] + m1[1]*m2[3],
      m1[0]*m2[1] + m1[1]*m2[4],
      m1[0]*m2[2] + m1[1]*m2[5] + m1[2],
      m1[3]*m2[0] + m1[4]*m2[3],
      m1[3]*m2[1] + m1[4]*m2[4],
      m1[3]*m2[2] + m1[4]*m2[5] + m1[5],
    ];
  }

  function matPivot(px, py, tx, ty, rot, sx = 1, sy = 1) {
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    const a = cs * sx;
    const b = sn * sx;
    const c = -sn * sy;
    const d = cs * sy;
    return [a, c, px + tx - (a * px + c * py), b, d, py + ty - (b * px + d * py)];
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
    // 2-stage damped spring physics for Blender chained hair bones
    hair1Angle: 0, hair1Vel: 0,
    hair2Angle: 0, hair2Vel: 0,
    // Auto-blink state (organic single + double blink!)
    blinkAmount: 0,
    blinkPhase: 0,
    blinkTimer: 0,
    doubleBlinkPending: false,
    nextBlinkAt: performance.now() + 2100,
    cur: { ...EXPR_PARAMS.idle },
    lastArmAngles: { uaL: 0, faL: 0, hdL: 0, uaR: 0, faR: 0, hdR: 0 },
    mouthOpenLive: 0,
    mouthWidthLive: 1,
    revertTimer: null,
    // Blender exported mesh data + WebGL state
    mesh: null,
    boneIdxByName: {},
    deformedPos: null,
    gl: null,
    glProg: null,
    glPosBuf: null,
    glUvBuf: null,
    glIdxBuf: null,
    glTexLight: null,
    glTexDark: null,
    glCanvas: null,
    faceCanvas: null,
    imgs: {},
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
    if (changed && rig.mounted) drawFrame((performance.now() - rig.startTime) / 1000);
  }

  function syncExprButtons() {
    const active = rig.baseExpr === 'happy' ? 'wave' : rig.baseExpr;
    document.querySelectorAll('[data-sari-expr]').forEach((btn) => {
      const on = btn.getAttribute('data-sari-expr') === active;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function applyStateVisuals() {
    const displayKey = rig.speaking ? 'speaking' : rig.baseExpr;
    if (rig.els.stage) {
      rig.els.stage.className = `avatar-stage state-${displayKey}${rig.compact ? ' is-compact' : ''}`;
    }
    if (rig.els.statusText) {
      rig.els.statusText.textContent = rig.speaking ? STATE_LABELS.speaking : (STATE_LABELS[rig.baseExpr] || 'Siaga');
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
      drawFrame((performance.now() - rig.startTime) / 1000);
    }
  }

  function setState(next, opts = {}) {
    if (!STATE_LABELS[next]) next = 'idle';
    clearTimeout(rig.revertTimer);
    if (next === 'speaking') {
      rig.speaking = true;
      rig.state = 'speaking';
      if (opts.baseExpr && EXPR_PARAMS[opts.baseExpr]) rig.baseExpr = opts.baseExpr;
      applyStateVisuals();
      if (rig.els.caption) rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS.speaking;
      if (!opts.keepSpeaking) {
        const dur = opts.durationMs || 2800;
        rig.speakUntil = performance.now() + dur;
        rig.revertTimer = setTimeout(() => {
          rig.speaking = false;
          rig.state = rig.baseExpr;
          applyStateVisuals();
          if (rig.els.caption) rig.els.caption.textContent = DEFAULT_CAPTIONS[rig.baseExpr] || DEFAULT_CAPTIONS.idle;
          if (isMotionReduced()) drawFrame((performance.now() - rig.startTime) / 1000);
        }, dur);
      }
      return;
    }
    rig.speaking = false;
    rig.state = next;
    rig.baseExpr = EXPR_PARAMS[next] ? next : 'idle';
    applyStateVisuals();
    if (rig.els.caption) rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS[next] || DEFAULT_CAPTIONS.idle;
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
      drawFrame((performance.now() - rig.startTime) / 1000);
    }
  }

  // =========================================================================
  // NATIVE WEBGL1 LINEAR BLEND SKINNING SETUP (Zero external libraries!)
  // =========================================================================
  function createGlTexture(gl, img) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  function initWebGL() {
    const canvas = rig.glCanvas;
    if (!canvas || !rig.mesh || !rig.imgs.texLight) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 aPos;
      attribute vec2 aUv;
      uniform vec2 uScale;
      uniform vec2 uOffset;
      uniform vec2 uViewport;
      varying vec2 vUv;
      void main() {
        vec2 screen = aPos * uScale + uOffset;
        vec2 clip = (screen / uViewport) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        vUv = aUv;
      }
    `;
    const fsSrc = `
      precision mediump float;
      uniform sampler2D uTex;
      varying vec2 vUv;
      void main() {
        gl_FragColor = texture2D(uTex, vUv);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    rig.gl = gl;
    rig.glProg = prog;
    rig.glPosBuf = gl.createBuffer();
    rig.glUvBuf = gl.createBuffer();
    rig.glIdxBuf = gl.createBuffer();

    const uvArr = new Float32Array(rig.mesh.uvs);
    gl.bindBuffer(gl.ARRAY_BUFFER, rig.glUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvArr, gl.STATIC_DRAW);

    const idxArr = new Uint16Array(rig.mesh.indices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rig.glIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxArr, gl.STATIC_DRAW);

    rig.deformedPos = new Float32Array(rig.mesh.positions.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, rig.glPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, rig.deformedPos, gl.DYNAMIC_DRAW);

    rig.glTexLight = createGlTexture(gl, rig.imgs.texLight);
    rig.glTexDark = rig.imgs.texDark ? createGlTexture(gl, rig.imgs.texDark) : rig.glTexLight;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Compute hierarchical 2D world matrices matching Blender RIG_Sari bone hierarchy!
  function solveBones(t) {
    const p = rig.cur;
    const reduced = isMotionReduced();
    const bones = rig.mesh.bones;
    const idx = rig.boneIdxByName;

    const breathY = reduced ? 0 : Math.sin(t * 1.65) * 1.9;
    const joyY = (p.happyArc > 0.5 && !reduced) ? -Math.abs(Math.sin(t * 5.2)) * 3.8 : 0;
    const swayRot = reduced ? 0 : Math.sin(t * 0.85) * 0.010 + rig.curPtrX * 0.014;
    const angryShake = (p.angerVein > 0.5 && !reduced) ? Math.sin(t * 30) * 1.3 : 0;

    // Distribute head tilt smoothly across Neck (~38%) -> Head (~62%) => ZERO neck crease!
    const totalTilt = p.headTilt + p.neckTilt + (reduced ? 0 : rig.curPtrX * 0.085);
    const neckRot = totalTilt * 0.38;
    const headRot = totalTilt * 0.62 + (rig.speaking && !reduced ? Math.sin(t * 7.5) * 0.014 : 0);
    const headTy = p.headY * 0.55 + (rig.speaking && !reduced ? Math.sin(t * 8.4) * 0.85 : 0);

    // Damped spring angles for Blender chained 2-bone bob hair!
    const breeze = reduced ? 0 : Math.sin(t * 1.55) * 0.032;
    const h1 = reduced ? 0 : (rig.hair1Angle + breeze);
    const h2 = reduced ? 0 : (rig.hair2Angle + Math.sin(t * 1.55 - 0.8) * 0.052);

    // Articulated 3-bone arms & hands (anatomical greeting wave + inward conversational speaking gestures!)
    const isWaving = rig.baseExpr === 'wave' || rig.baseExpr === 'happy';
    const isShy = rig.baseExpr === 'shy';
    const isAlert = rig.baseExpr === 'alert';
    const isSpeaking = rig.speaking || performance.now() < rig.speakUntil;

    const breathUa = reduced ? 0 : Math.sin(t * 1.65) * 0.018;
    const breathFa = reduced ? 0 : Math.sin(t * 1.65 - 0.65) * 0.025;
    const breathHd = reduced ? 0 : Math.sin(t * 1.65 - 1.15) * 0.030;

    // Live2D-style follow-through wave (forearm leads, wrist snaps gently after!)
    const waveFa = (isWaving && !reduced) ? Math.sin(t * 8.5 - 0.6) * 0.07 : 0;
    const waveHd = (isWaving && !reduced) ? Math.sin(t * 8.5) * 0.24 : 0;
    const shyFidget = (isShy && !reduced) ? Math.sin(t * 3.8) * 0.045 : 0;

    // Natural chest/waist INWARD conversational gestures (never sideways wings!)
    const spActive = isSpeaking && !reduced && !isWaving && !isAlert;
    const speakUaL = spActive ? (0.14 + Math.sin(t * 2.8) * 0.04) : 0;
    const speakFaL = spActive ? (-0.54 - Math.max(0, Math.sin(t * 3.4 + 0.3)) * 0.22) : 0;
    const speakHdL = spActive ? Math.sin(t * 4.8) * 0.12 : 0;
    const speakUaR = spActive ? (-0.16 - Math.sin(t * 2.6 + 1.0) * 0.04) : 0;
    const speakFaR = spActive ? (0.58 + Math.max(0, Math.sin(t * 3.2 + 1.2)) * 0.22) : 0;
    const speakHdR = spActive ? -Math.sin(t * 4.6 + 0.7) * 0.14 : 0;

    const uaL = p.uaL + breathUa + speakUaL;
    const faL = p.faL + breathFa + shyFidget + speakFaL;
    const hdL = p.hdL + breathHd + speakHdL;
    const uaR = p.uaR - breathUa + speakUaR;
    const faR = p.faR - breathFa - shyFidget + waveFa + speakFaR;
    const hdR = p.hdR - breathHd + waveHd + speakHdR;
    const faScaleL = spActive ? Math.min(p.faScaleL, 0.92) : p.faScaleL;
    const faScaleR = spActive ? Math.min(p.faScaleR, 0.92) : p.faScaleR;
    rig.lastArmAngles = { uaL, faL, hdL, uaR, faR, hdR };

    const localMats = bones.map((b) => matPivot(b.x, b.y, 0, 0, 0, 1, 1));
    localMats[idx.Root]  = matPivot(bones[idx.Root].x, bones[idx.Root].y, angryShake, 0, swayRot * 0.35, 1, 1);
    localMats[idx.Spine] = matPivot(bones[idx.Spine].x, bones[idx.Spine].y, 0, breathY * 0.35 + joyY * 0.4, swayRot * 0.55, 1, 1);
    localMats[idx.Chest] = matPivot(bones[idx.Chest].x, bones[idx.Chest].y, 0, breathY * 0.75 + joyY * 0.65, swayRot * 0.35, 1 + (reduced ? 0 : Math.sin(t * 1.65) * 0.008), 1);
    localMats[idx.Neck]  = matPivot(bones[idx.Neck].x, bones[idx.Neck].y, 0, headTy * 0.35, neckRot, 1, 1);
    localMats[idx.Head]  = matPivot(bones[idx.Head].x, bones[idx.Head].y, 0, headTy * 0.65, headRot, 1, 1);
    localMats[idx.Hair_L_1] = matPivot(bones[idx.Hair_L_1].x, bones[idx.Hair_L_1].y, 0, 0, h1 * 0.85, 1, 1);
    localMats[idx.Hair_L_2] = matPivot(bones[idx.Hair_L_2].x, bones[idx.Hair_L_2].y, 0, 0, h2 * 1.15, 1, 1);
    localMats[idx.Hair_R_1] = matPivot(bones[idx.Hair_R_1].x, bones[idx.Hair_R_1].y, 0, 0, h1 * 0.85, 1, 1);
    localMats[idx.Hair_R_2] = matPivot(bones[idx.Hair_R_2].x, bones[idx.Hair_R_2].y, 0, 0, h2 * 1.15, 1, 1);
    localMats[idx.Hair_Bangs] = matPivot(bones[idx.Hair_Bangs].x, bones[idx.Hair_Bangs].y, 0, 0, h1 * 0.35, 1, 1);
    if (idx.UpperArm_L !== undefined) localMats[idx.UpperArm_L] = matPivot(bones[idx.UpperArm_L].x, bones[idx.UpperArm_L].y, 0, 0, uaL, 1, 1);
    if (idx.Forearm_L  !== undefined) localMats[idx.Forearm_L]  = matPivot(bones[idx.Forearm_L].x,  bones[idx.Forearm_L].y,  0, 0, faL, 1, faScaleL);
    if (idx.Hand_L     !== undefined) localMats[idx.Hand_L]     = matPivot(bones[idx.Hand_L].x,     bones[idx.Hand_L].y,     0, 0, hdL, 1, 1 / Math.max(0.75, faScaleL));
    if (idx.UpperArm_R !== undefined) localMats[idx.UpperArm_R] = matPivot(bones[idx.UpperArm_R].x, bones[idx.UpperArm_R].y, 0, 0, uaR, 1, 1);
    if (idx.Forearm_R  !== undefined) localMats[idx.Forearm_R]  = matPivot(bones[idx.Forearm_R].x,  bones[idx.Forearm_R].y,  0, 0, faR, 1, faScaleR);
    if (idx.Hand_R     !== undefined) localMats[idx.Hand_R]     = matPivot(bones[idx.Hand_R].x,     bones[idx.Hand_R].y,     0, 0, hdR, 1, 1 / Math.max(0.75, faScaleR));

    const worldMats = new Array(bones.length);
    for (let i = 0; i < bones.length; i++) {
      const pid = bones[i].parent;
      worldMats[i] = pid >= 0 ? matMul(worldMats[pid], localMats[i]) : localMats[i];
    }
    return worldMats;
  }

  function applySkinning(worldMats) {
    const pos = rig.mesh.positions;
    const bIdx = rig.mesh.boneIndices;
    const bWgt = rig.mesh.boneWeights;
    const out = rig.deformedPos;
    const count = pos.length / 2;

    for (let i = 0; i < count; i++) {
      const x = pos[i * 2];
      const y = pos[i * 2 + 1];
      let dx = 0;
      let dy = 0;
      const base = i * 4;
      for (let k = 0; k < 4; k++) {
        const w = bWgt[base + k];
        if (w <= 0) continue;
        const m = worldMats[bIdx[base + k]];
        dx += (m[0] * x + m[1] * y + m[2]) * w;
        dy += (m[3] * x + m[4] * y + m[5]) * w;
      }
      out[i * 2] = dx;
      out[i * 2 + 1] = dy;
    }
  }

  // =========================================================================
  // 2D FACIAL EXPRESSION OVERLAY (Locked to Exact Blender Head Bone Matrix!)
  // =========================================================================
  function drawAnimeEye(ctx, eye, isRight, p, blink, gazeX, gazeY) {
    const open = Math.max(0, Math.min(1.22, p.eyeOpen * (1 - blink)));
    ctx.save();
    ctx.translate(eye.cx, eye.cy);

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
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-eye.rx, 0);
    ctx.bezierCurveTo(-eye.rx * 0.85, -ryOpen * 1.15, eye.rx * 0.85, -ryOpen * 1.15, eye.rx, 0);
    ctx.bezierCurveTo(eye.rx * 0.85, ryOpen * 1.18, -eye.rx * 0.85, ryOpen * 1.18, -eye.rx, 0);
    ctx.closePath();
    ctx.fillStyle = RIG.colors.sclera;
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = RIG.colors.scleraShadow;
    ctx.fillRect(-eye.rx - 2, -ryOpen - 2, eye.rx * 2 + 4, ryOpen * 0.56);

    const ix = gazeX;
    const iy = gazeY * 0.65;
    const irx = eye.rx * 0.54 * p.pupilScale;
    const iry = eye.ry * 0.88 * p.pupilScale;

    ctx.beginPath();
    ctx.ellipse(ix, iy, irx, iry, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.irisDark;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ix, iy + iry * 0.12, irx * 0.86, iry * 0.78, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.irisMid;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ix, iy + iry * 0.36, irx * 0.72, iry * 0.42, 0, 0, Math.PI);
    ctx.fillStyle = RIG.colors.irisLight;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ix, iy + 0.2, irx * 0.46, iry * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = RIG.colors.pupil;
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(ix + irx * 0.42, iy - iry * 0.36, Math.max(1.1, irx * 0.24), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix - irx * 0.36, iy + iry * 0.38, Math.max(0.7, irx * 0.12), 0, Math.PI * 2);
    ctx.fill();

    if (p.tears > 0.25) {
      ctx.globalAlpha = Math.min(1, p.tears);
      ctx.fillStyle = 'rgba(235, 246, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, eye.ry * 0.62, eye.rx * 0.62, eye.ry * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    ctx.strokeStyle = RIG.colors.lash;
    ctx.lineWidth = isRight ? 2.8 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(isRight ? -eye.rx * 1.02 : -eye.rx * 1.12, 0.3);
    ctx.bezierCurveTo(-eye.rx * 0.72, -ryOpen * 1.24, eye.rx * 0.72, -ryOpen * 1.24, isRight ? eye.rx * 1.14 : eye.rx * 0.98, -0.4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(43, 24, 14, 0.42)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-eye.rx * 0.62, ryOpen * 0.88);
    ctx.quadraticCurveTo(0, ryOpen * 1.08, eye.rx * 0.62, ryOpen * 0.86);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(130, 82, 54, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-eye.rx * 0.66, -ryOpen * 1.35);
    ctx.quadraticCurveTo(0, -ryOpen * 1.65, eye.rx * 0.66, -ryOpen * 1.32);
    ctx.stroke();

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
        ctx.moveTo(-hw, -smile * 0.25);
        ctx.quadraticCurveTo(0, -smile * 0.12 + 0.6, hw, -smile * 0.25);
        ctx.quadraticCurveTo(hw * 0.82, oh + smile * 0.16, 0, oh + smile * 0.26);
        ctx.quadraticCurveTo(-hw * 0.82, oh + smile * 0.16, -hw, -smile * 0.25);
      } else {
        ctx.moveTo(-hw, 2.2);
        ctx.quadraticCurveTo(0, -2.5, hw, 2.2);
        ctx.quadraticCurveTo(hw * 0.7, oh * 0.9, 0, oh * 0.75);
        ctx.quadraticCurveTo(-hw * 0.7, oh * 0.9, -hw, 2.2);
      }
      ctx.closePath();
      ctx.fillStyle = RIG.colors.mouthIn;
      ctx.fill();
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
      ctx.strokeStyle = '#6c3224';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.85, -smile * 0.18);
      ctx.quadraticCurveTo(0, smile, hw * 0.85, -smile * 0.18);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(182, 108, 88, 0.35)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.35, 3.6 + open * 6.5);
    ctx.quadraticCurveTo(0, 4.9 + open * 6.5, hw * 0.35, 3.6 + open * 6.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawAnimeFx(ctx, p, t) {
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

  // =========================================================================
  // ANATOMICAL CEL-SHADED HANDS (Locked Rigidly to Blender Hand_L / Hand_R!)
  // Local origin (0,0) = wrist pivot, +Y = outward along fingers away from cuff
  // Inner thumb sign (palm facing viewer): side==='L' => +1, side==='R' => -1
  // =========================================================================
  function drawAnatomicalHand(ctx, side, pose, handMat, bonePivot) {
    if (!handMat || !bonePivot) return;
    ctx.save();
    ctx.transform(handMat[0], handMat[3], handMat[1], handMat[4], handMat[2], handMat[5]);
    ctx.translate(bonePivot.x, bonePivot.y);

    if (pose === 'relaxed') {
      const spr = side === 'L' ? rig.imgs.handLRel : rig.imgs.handRRel;
      if (spr) {
        ctx.drawImage(spr, -40, -12, 80, 90);
        ctx.restore();
        return;
      }
    }

    const skin = '#e9ba93';
    const shade = '#d2986d';
    const ink = '#2b180e';
    // Flip horizontally so palm-facing thumb always sits on the INNER side (toward Sari's face/body)!
    const ts = side === 'L' ? 1 : -1;
    ctx.scale(ts, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.65;

    const finger = (x0, y0, x1, y1, w) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * (w * 0.5);
      const ny = (dx / len) * (w * 0.5);
      ctx.beginPath();
      ctx.moveTo(x0 + nx, y0 + ny);
      ctx.lineTo(x1 + nx * 0.85, y1 + ny * 0.85);
      ctx.arc(x1, y1, w * 0.42, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
      ctx.lineTo(x0 - nx, y0 - ny);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
    };

    if (pose === 'open_palm') {
      // Open greeting palm facing viewer (waving!): thumb inner (+x), natural finger cascade
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.quadraticCurveTo(-13, 12, -12, 26);
      ctx.quadraticCurveTo(-6, 33, 6, 32);
      ctx.quadraticCurveTo(14, 28, 13, 14);
      ctx.quadraticCurveTo(13, 4, 10, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      // Subtle palm warmth shading
      ctx.fillStyle = shade;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(2, 18, 8, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // 4 softly spread upright fingers (pinky -> ring -> middle -> index)
      finger(-10.5, 25, -16, 48, 6.2); // Pinky
      finger(-4.0,  28, -5.5, 58, 7.0); // Ring
      finger(3.0,   29, 3.8, 62, 7.2);  // Middle
      finger(9.5,   26, 13.5, 55, 7.0); // Index
      // Opposing thumb on inner side (+x)
      finger(11.0, 11, 24.5, 26, 8.2);
      // Clean anime palm crease line
      ctx.strokeStyle = 'rgba(130, 74, 48, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(8, 22);
      ctx.quadraticCurveTo(0, 26, -8, 24);
      ctx.stroke();
    } else if (pose === 'speaking_open') {
      // Soft 3/4 conversational open-cupped gesture hand
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.quadraticCurveTo(-11, 14, -9, 27);
      ctx.quadraticCurveTo(0, 32, 9, 29);
      ctx.quadraticCurveTo(12, 15, 9, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      finger(-7.5, 25, -10.5, 46, 5.8);
      finger(-2.0, 27, -2.5, 52, 6.4);
      finger(3.8,  27, 4.8, 54, 6.6);
      finger(8.5,  24, 11.2, 47, 6.4);
      finger(9.0,  10, 18.5, 24, 7.6);
    } else if (pose === 'fist') {
      // Crisp clenched anime fist (hands-on-hips angry / alert off-hand)
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.quadraticCurveTo(-13, 10, -12, 22);
      ctx.quadraticCurveTo(-10, 32, 2, 32);
      ctx.quadraticCurveTo(13, 30, 13, 17);
      ctx.quadraticCurveTo(13, 6, 10, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      // Curled knuckle bands
      ctx.fillStyle = shade;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.roundRect(-10, 16, 20, 10, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      for (const kx of [-6, -1, 4, 9]) {
        ctx.beginPath();
        ctx.moveTo(kx, 18);
        ctx.lineTo(kx, 29);
        ctx.strokeStyle = 'rgba(72, 40, 24, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      // Thumb tucked firmly across front
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      finger(10.5, 11, -1.5, 17, 7.8);
    } else if (pose === 'chin_think') {
      // Contemplative chin-touch hand: extended relaxed index finger + softly curled fingers
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.quadraticCurveTo(-11, 14, -10, 25);
      ctx.quadraticCurveTo(0, 30, 10, 26);
      ctx.quadraticCurveTo(12, 14, 9, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      // Curled back fingers
      ctx.fillStyle = shade;
      for (const [fx, fy, fr] of [[-7, 25, 4.8], [-1.5, 27, 5.2], [4, 26, 5.2]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Gently extended thoughtful index finger
      finger(8.0, 22, 13.0, 50, 6.8);
      // Relaxed thumb cradling chin line
      finger(9.5, 11, 19.5, 23, 7.2);
    } else if (pose === 'shy_curl') {
      // Timid softly cupped fingers tucked inward
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.quadraticCurveTo(-11, 13, -9, 26);
      ctx.quadraticCurveTo(0, 31, 9, 26);
      ctx.quadraticCurveTo(11, 13, 9, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      finger(-6.5, 24, -4.0, 41, 6.0);
      finger(-1.5, 26, 1.5, 44, 6.2);
      finger(3.5,  25, 6.5, 42, 6.2);
      finger(8.0,  22, 10.5, 36, 5.8);
      finger(8.5,  10, 14.5, 23, 6.8);
    } else {
      // 'ht_grip': compact gripping fingers pressing shoulder HT radio PTT
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.quadraticCurveTo(-12, 11, -10, 24);
      ctx.quadraticCurveTo(0, 29, 10, 25);
      ctx.quadraticCurveTo(12, 12, 9, -2);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.stroke();
      finger(-6, 22, -2, 34, 6.2);
      finger(0,  23, 4,  36, 6.4);
      finger(6,  22, 9,  33, 6.2);
      finger(9,  10, 16, 19, 7.2);
    }
    ctx.restore();
  }

  function drawFrame(t) {
    if (!rig.loaded || !rig.glCanvas || !rig.faceCanvas) return;
    const rect = rig.glCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (rig.glCanvas.width !== pw || rig.glCanvas.height !== ph) {
      rig.glCanvas.width = pw;
      rig.glCanvas.height = ph;
    }
    if (rig.faceCanvas.width !== pw || rig.faceCanvas.height !== ph) {
      rig.faceCanvas.width = pw;
      rig.faceCanvas.height = ph;
    }

    // Crisp hip-up framing inside the top stage box so both forearms & hands show clearly!
    const visibleH = 482;
    const fitScale = Math.min(rect.width / 380, rect.height / visibleH);
    const drawX = (rect.width - RIG.w * fitScale) / 2;
    const drawY = Math.round(4 - 18 * fitScale);

    const worldMats = solveBones(t);
    const headMat = worldMats[rig.boneIdxByName.Head];

    // 1. Draw Blender-weighted continuous mesh via native WebGL (ZERO cut seams, ZERO white flash!)
    if (rig.gl && rig.glProg) {
      applySkinning(worldMats);
      const gl = rig.gl;
      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(rig.glProg);

      gl.bindBuffer(gl.ARRAY_BUFFER, rig.glPosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, rig.deformedPos);
      const aPos = gl.getAttribLocation(rig.glProg, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, rig.glUvBuf);
      const aUv = gl.getAttribLocation(rig.glProg, 'aUv');
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(gl.getUniformLocation(rig.glProg, 'uScale'), fitScale, fitScale);
      gl.uniform2f(gl.getUniformLocation(rig.glProg, 'uOffset'), drawX, drawY);
      gl.uniform2f(gl.getUniformLocation(rig.glProg, 'uViewport'), rect.width, rect.height);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, rig.theme === 'dark' ? rig.glTexDark : rig.glTexLight);
      gl.uniform1i(gl.getUniformLocation(rig.glProg, 'uTex'), 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rig.glIdxBuf);
      gl.drawElements(gl.TRIANGLES, rig.mesh.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    // 2. Draw dynamic 2D face expressions transformed EXACTLY by Blender's live Head bone matrix!
    const ctx = rig.faceCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Fallback body draw if WebGL unavailable
    const fallbackTex = rig.theme === 'dark' ? rig.imgs.texDark : rig.imgs.texLight;
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.scale(fitScale, fitScale);
    if (!rig.gl && fallbackTex) ctx.drawImage(fallbackTex, 0, 0, 480, 820, 0, 0, 480, 820);

    // Lock face overlay to exact Head bone world matrix => 0.0px drift!
    ctx.save();
    ctx.transform(headMat[0], headMat[3], headMat[1], headMat[4], headMat[2], headMat[5]);
    const p = rig.cur;
    const reduced = isMotionReduced();
    drawAnimeFx(ctx, p, t);
    const gazeX = p.gazeX + (reduced ? 0 : rig.curPtrX * 2.8);
    const gazeY = p.gazeY + (reduced ? 0 : rig.curPtrY * 1.8);
    drawAnimeEye(ctx, RIG.leftEye, false, p, rig.blinkAmount, gazeX, gazeY);
    drawAnimeEye(ctx, RIG.rightEye, true, p, rig.blinkAmount, gazeX, gazeY);
    drawBrow(ctx, RIG.leftBrow, p.browLY, p.browLAng, p.browCurve);
    drawBrow(ctx, RIG.rightBrow, p.browRY, p.browRAng, p.browCurve);
    if (rig.imgs.hairBangs) {
      ctx.save();
      ctx.translate(reduced ? 0 : rig.hair1Angle * 4.5, 0);
      ctx.drawImage(rig.imgs.hairBangs, 0, 0);
      ctx.restore();
    }
    drawMouth(ctx, p, rig.mouthOpenLive, rig.mouthWidthLive);
    ctx.restore();

    // 3. Draw anatomically accurate pose-specific hands locked rigidly to Blender Hand_L / Hand_R!
    const hpBase = HAND_POSES[rig.baseExpr] || HAND_POSES.idle;
    const isSpeakingNow = rig.speaking || performance.now() < rig.speakUntil;
    const isWaveOrAlert = rig.baseExpr === 'wave' || rig.baseExpr === 'happy' || rig.baseExpr === 'alert';
    const handPoseL = (isSpeakingNow && !isWaveOrAlert) ? 'speaking_open' : hpBase.L;
    const handPoseR = (isSpeakingNow && !isWaveOrAlert) ? 'speaking_open' : hpBase.R;
    const idxHL = rig.boneIdxByName.Hand_L;
    const idxHR = rig.boneIdxByName.Hand_R;
    if (idxHL !== undefined) drawAnatomicalHand(ctx, 'L', handPoseL, worldMats[idxHL], rig.mesh.bones[idxHL]);
    if (idxHR !== undefined) drawAnatomicalHand(ctx, 'R', handPoseR, worldMats[idxHR], rig.mesh.bones[idxHR]);
    ctx.restore();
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

    // Smooth pointer tracking
    const ptrSmooth = 1 - Math.exp(-8.5 * dt);
    rig.curPtrX = lerp(rig.curPtrX, rig.pointerX, ptrSmooth);
    rig.curPtrY = lerp(rig.curPtrY, rig.pointerY, ptrSmooth);

    // Chained 2-bone damped spring physics for Blender bob hair!
    const targetH1 = -(rig.cur.headTilt + rig.curPtrX * 0.085) * 0.85;
    rig.hair1Vel += ((targetH1 - rig.hair1Angle) * 58 - rig.hair1Vel * 7.2) * dt;
    rig.hair1Angle += rig.hair1Vel * dt;
    const targetH2 = -rig.hair1Angle * 0.65 + targetH1 * 0.7;
    rig.hair2Vel += ((targetH2 - rig.hair2Angle) * 42 - rig.hair2Vel * 5.8) * dt;
    rig.hair2Angle += rig.hair2Vel * dt;

    // Smooth expression interpolation (numeric channels only)
    const target = EXPR_PARAMS[rig.baseExpr] || EXPR_PARAMS.idle;
    const exprSmooth = 1 - Math.exp(-10.0 * dt);
    for (const k of Object.keys(target)) {
      if (typeof target[k] === 'number') {
        rig.cur[k] = lerp(rig.cur[k], target[k], exprSmooth);
      }
    }

    // Zero-flash 60fps vowel lip-sync
    if (rig.speaking || now < rig.speakUntil) {
      const syllable = Math.max(0, Math.sin(t * 14.5) * 0.58 + Math.sin(t * 8.2) * 0.36 + 0.16);
      rig.mouthOpenLive = lerp(rig.mouthOpenLive, Math.min(1, syllable), 1 - Math.exp(-18 * dt));
      rig.mouthWidthLive = lerp(rig.mouthWidthLive, 0.85 + Math.sin(t * 6.5) * 0.22, 1 - Math.exp(-14 * dt));
    } else {
      rig.mouthOpenLive = lerp(rig.mouthOpenLive, rig.cur.mouthOpen, exprSmooth);
      rig.mouthWidthLive = lerp(rig.mouthWidthLive, rig.cur.mouthW, exprSmooth);
    }

    updateBlink(now, dt);
    drawFrame(t);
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
      drawFrame((performance.now() - rig.startTime) / 1000);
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
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }

  function speak(rawText, opts = {}) {
    const clean = String(rawText || '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').replace(/•/g, '').replace(/\s+/g, ' ').trim().slice(0, 320);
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
          if (isMotionReduced()) drawFrame((performance.now() - rig.startTime) / 1000);
        };
        u.onerror = () => setState('speaking', { durationMs: estMs, baseExpr: opts.baseExpr });
        window.speechSynthesis.speak(u);
        return;
      } catch { /* fallback */ }
    }
    setState('speaking', { durationMs: estMs, baseExpr: opts.baseExpr });
  }

  function toggleVoice() {
    if (isDeafVisual() && !rig.voiceEnabled) {
      setState('idle', { caption: 'Mode Visual Tunarungu aktif. Nonaktifkan mode tersebut jika ingin suara otomatis.', autoRevertMs: 2600 });
      return false;
    }
    return setVoiceEnabled(!rig.voiceEnabled);
  }

  function toggleCompact() {
    rig.compact = !rig.compact;
    applyStateVisuals();
    if (rig.els.collapseBtn) rig.els.collapseBtn.textContent = rig.compact ? 'Luaskan' : 'Ringkas';
    if (!rig.compact && rig.open) drawFrame((performance.now() - rig.startTime) / 1000);
  }

  function setOpen(isOpen) {
    rig.open = Boolean(isOpen);
    if (rig.open) {
      syncTheme();
      drawFrame((performance.now() - rig.startTime) / 1000);
      startLoop();
    } else {
      stopLoop();
      stopSpeech();
    }
  }

  async function preloadAssets() {
    const [meshData, texLight, texDark, hairBangs, handLRel, handRRel] = await Promise.all([
      fetch(ASSETS.rigJson).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      loadImage(ASSETS.texLight),
      loadImage(ASSETS.texDark),
      loadImage(ASSETS.hairBangs),
      loadImage(ASSETS.handLRel),
      loadImage(ASSETS.handRRel),
    ]);
    rig.mesh = meshData;
    rig.imgs = { texLight, texDark, hairBangs, handLRel, handRRel };
    if (meshData && Array.isArray(meshData.bones)) {
      rig.boneIdxByName = {};
      meshData.bones.forEach((b, i) => { rig.boneIdxByName[b.name] = i; });
      initWebGL();
    }
    rig.loaded = Boolean(meshData && texLight);
    if (rig.open) drawFrame((performance.now() - rig.startTime) / 1000);
  }

  function buildStageBackdropSvg() {
    return `
      <div class="av-sprite-backdrop" aria-hidden="true">
        <svg viewBox="0 0 320 214" preserveAspectRatio="xMidYMid slice" class="av-sprite-bg-svg">
          <rect class="av-bg-paper" width="320" height="214"/>
          <g class="av-bg-plank">
            <rect x="0" y="0" width="44" height="214" opacity="0.45"/>
            <rect x="276" y="0" width="44" height="214" opacity="0.45"/>
            <line x1="44" y1="0" x2="44" y2="214" stroke-width="1"/>
            <line x1="276" y1="0" x2="276" y2="214" stroke-width="1"/>
          </g>
          <g class="av-bg-window">
            <rect class="av-window-mat" x="56" y="10" width="208" height="176" rx="8" stroke-width="1.2"/>
            <path class="av-bg-bridge" d="M56 146 L90 146 Q116 106 142 146 Q164 96 186 146 Q210 106 234 146 L264 146 L264 186 L56 186 Z" opacity="0.22"/>
            <path class="av-bg-bridge" d="M56 146 L264 146" fill="none" stroke-width="1.2" opacity="0.28"/>
          </g>
          <g class="av-bg-motif" fill="none" stroke-width="1.3" stroke-linecap="round" opacity="0.38">
            <path d="M12 22 C24 22 28 32 22 38 C18 42 12 38 14 33"/>
            <path d="M308 22 C296 22 292 32 298 38 C302 42 308 38 306 33"/>
            <path d="M12 166 L24 154 L36 166 L24 178 Z"/>
            <path d="M284 166 L296 154 L308 166 L296 178 Z"/>
          </g>
          <rect class="av-desk-sill" x="0" y="186" width="320" height="28" opacity="0.55"/>
          <line class="av-desk-line" x1="0" y1="186" x2="320" y2="186" stroke-width="1.2" opacity="0.45"/>
        </svg>
      </div>`;
  }

  function mountCanvases() {
    const stageSlot = document.getElementById('avatar-stage-canvas');
    if (stageSlot) {
      stageSlot.innerHTML = `${buildStageBackdropSvg()}<canvas id="sari-gl-canvas" class="sari-rig-canvas" aria-label="Ilustrasi Sari berbasis rig Blender 5.3"></canvas><canvas id="sari-face-canvas" class="sari-face-canvas" aria-hidden="true"></canvas>`;
      rig.glCanvas = document.getElementById('sari-gl-canvas');
      rig.faceCanvas = document.getElementById('sari-face-canvas');
    }
    const fabSlot = document.getElementById('chat-fab-avatar');
    if (fabSlot) fabSlot.innerHTML = renderMiniPortrait();
  }

  function mount() {
    if (rig.mounted) return;
    mountCanvases();
    rig.els = {
      stage: document.getElementById('avatar-stage'),
      canvasSlot: document.getElementById('avatar-stage-canvas'),
      statusText: document.getElementById('avatar-status-text'),
      caption: document.getElementById('avatar-caption'),
      voiceBtn: document.getElementById('btn-avatar-voice'),
      collapseBtn: document.getElementById('btn-avatar-collapse'),
    };

    window.addEventListener('pointermove', (e) => {
      if (!rig.open || isMotionReduced()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const rect = rig.els.stage?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : vw - 220;
      const cy = rect ? rect.top + rect.height * 0.42 : vh - 460;
      rig.pointerX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(180, vw * 0.32)));
      rig.pointerY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(160, vh * 0.35)));
    }, { passive: true });

    rig.themeObserver = new MutationObserver(() => syncTheme());
    rig.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const greetCycle = ['wave', 'happy', 'listening'];
    let greetIdx = 0;
    const onInteract = () => {
      const expr = greetCycle[greetIdx % greetCycle.length];
      greetIdx += 1;
      setState(expr, { autoRevertMs: 2600 });
    };
    if (rig.els.canvasSlot) {
      rig.els.canvasSlot.addEventListener('click', onInteract);
      rig.els.canvasSlot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInteract(); }
      });
    }

    if (rig.els.voiceBtn) rig.els.voiceBtn.addEventListener('click', toggleVoice);
    if (rig.els.collapseBtn) rig.els.collapseBtn.addEventListener('click', toggleCompact);
    window.addEventListener('resize', () => { if (rig.open) drawFrame((performance.now() - rig.startTime) / 1000); }, { passive: true });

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
    syncExprButtons,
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
    getArmAngles: () => ({ ...rig.lastArmAngles }),
    isWebGLActive: () => Boolean(rig.gl),
  };
})();
