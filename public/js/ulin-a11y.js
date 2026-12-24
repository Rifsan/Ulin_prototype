(() => {
  'use strict';

  const STORAGE_KEY = 'ulin_a11y';
  const SCALE_VALUES = [100, 120, 140];

  const DEFAULTS = {
    highContrast: false,
    textScale: 100,
    bigTargets: false,
    dyslexiaFont: false,
    readingGuide: false,
    reduceMotion: false,
    screenReader: false,
    deafVisual: false,
    dictationEnabled: false,
    preset: 'none',
  };

  const PRESETS = {
    low_vision: {
      label: 'Low Vision / Tunanetra',
      values: {
        highContrast: true,
        textScale: 140,
        bigTargets: false,
        dyslexiaFont: false,
        readingGuide: false,
        reduceMotion: false,
        screenReader: true,
        deafVisual: false,
        dictationEnabled: false,
      },
    },
    motor: {
      label: 'Motorik & Lansia',
      values: {
        highContrast: false,
        textScale: 100,
        bigTargets: true,
        dyslexiaFont: false,
        readingGuide: false,
        reduceMotion: true,
        screenReader: false,
        deafVisual: false,
        dictationEnabled: true,
      },
    },
    dyslexia: {
      label: 'Ramah Disleksia',
      values: {
        highContrast: false,
        textScale: 100,
        bigTargets: false,
        dyslexiaFont: true,
        readingGuide: true,
        reduceMotion: false,
        screenReader: false,
        deafVisual: false,
        dictationEnabled: false,
      },
    },
    deaf: {
      label: 'Tunarungu',
      values: {
        highContrast: false,
        textScale: 100,
        bigTargets: false,
        dyslexiaFont: false,
        readingGuide: false,
        reduceMotion: false,
        screenReader: false,
        deafVisual: true,
        dictationEnabled: false,
      },
    },
  };

  const TOGGLE_KEYS = [
    'highContrast',
    'bigTargets',
    'dyslexiaFont',
    'readingGuide',
    'reduceMotion',
    'screenReader',
    'deafVisual',
    'dictationEnabled',
  ];

  const TOGGLE_LABELS = {
    highContrast: 'Kontras Tinggi AAA',
    bigTargets: 'Target Klik Besar',
    dyslexiaFont: 'Ramah Disleksia',
    readingGuide: 'Garis Bantu Baca',
    reduceMotion: 'Kurangi Gerak dan Animasi',
    screenReader: 'Baca Layar Suara',
    deafVisual: 'Mode Visual Tunarungu',
    dictationEnabled: 'Input Suara / Dikte Diperbesar',
  };

  const SHORTCUT_VIEWS = {
    '1': { view: 'dashboard', label: 'Dashboard' },
    '2': { view: 'submit', label: 'Pengajuan' },
    '3': { view: 'queue', label: 'Persetujuan' },
    '4': { view: 'map', label: 'Peta Respons' },
    '5': { view: 'execution', label: 'Tindak Lanjut' },
    '6': { view: 'tracking', label: 'Pelacakan Permohonan' },
  };

  const osReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  let prefs = loadPrefs();
  let lastTriggerEl = null;
  let lastSpokenEl = null;
  let lastSpokenAt = 0;
  let announceTimer = null;
  let bannerTimer = null;
  let guideY = 180;
  let activeRecognition = null;
  let activeMicTargetId = null;
  let dictationBaseText = '';
  let handlers = {
    onNavigate: null,
    onNotify: null,
  };

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
      const scale = SCALE_VALUES.includes(Number(raw.textScale)) ? Number(raw.textScale) : 100;
      const loaded = {
        highContrast: Boolean(raw.highContrast),
        textScale: scale,
        bigTargets: Boolean(raw.bigTargets),
        dyslexiaFont: Boolean(raw.dyslexiaFont),
        readingGuide: Boolean(raw.readingGuide),
        reduceMotion: Boolean(raw.reduceMotion),
        screenReader: Boolean(raw.screenReader),
        deafVisual: Boolean(raw.deafVisual),
        dictationEnabled: Boolean(raw.dictationEnabled),
        preset: 'none',
      };
      if (loaded.deafVisual && loaded.screenReader) {
        loaded.screenReader = false;
      }
      loaded.preset = detectPreset(loaded);
      return loaded;
    } catch {
      return { ...DEFAULTS };
    }
  }

  function detectPreset(state) {
    const isDefault = state.textScale === 100 && TOGGLE_KEYS.every((k) => state[k] === DEFAULTS[k]);
    if (isDefault) return 'none';
    for (const [id, def] of Object.entries(PRESETS)) {
      const matchScale = state.textScale === def.values.textScale;
      const matchFlags = TOGGLE_KEYS.every((k) => state[k] === def.values[k]);
      if (matchScale && matchFlags) return id;
    }
    return 'custom';
  }

  function savePrefs() {
    prefs.preset = detectPreset(prefs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch { /* ignore storage errors */ }
  }

  function countActiveOptions() {
    let total = prefs.textScale > 100 ? 1 : 0;
    TOGGLE_KEYS.forEach((k) => {
      if (prefs[k]) total += 1;
    });
    return total;
  }

  function isReducedMotion() {
    return Boolean(prefs.reduceMotion || osReducedMotion);
  }

  function cleanText(raw) {
    return String(raw || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatVisualSnippet(raw, maxLen = 440) {
    const cleaned = cleanText(raw);
    if (cleaned.length <= maxLen) return cleaned;
    const slice = cleaned.slice(0, maxLen);
    const lastBullet = slice.lastIndexOf(' • ');
    let lastSentenceEnd = -1;
    const sentenceRe = /[^\d\s.]\.\s/g;
    let sm;
    while ((sm = sentenceRe.exec(slice)) !== null) {
      lastSentenceEnd = sm.index + 1;
    }
    const lastSpace = slice.lastIndexOf(' ');
    const minBoundary = maxLen * 0.65;
    let cut = slice;
    if (lastBullet >= minBoundary && lastBullet >= lastSentenceEnd) {
      cut = slice.slice(0, lastBullet);
    } else if (lastSentenceEnd >= minBoundary) {
      cut = slice.slice(0, lastSentenceEnd + 1);
    } else if (lastSpace > 0) {
      cut = slice.slice(0, lastSpace);
    }
    cut = cut
      .replace(/\s*•\s*[^•:]{1,40}:\s*$/, '')
      .replace(/\s+(?:update terakhir|catatan|keterangan|pendukung|lokasi|prioritas|status|tim lapangan|pj utama):\s*$/i, '')
      .replace(/[\s•:;,\-–—]+$/, '')
      .trim();
    if (!cut) return `${slice.trim()}...`;
    return cut.endsWith('.') ? `${cut} ...` : `${cut}...`;
  }

  function positionVisualBanner(banner) {
    if (!banner) return;
    const utilBar = document.querySelector('.utility-strip');
    let topPx = 14;
    if (utilBar) {
      const rect = utilBar.getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > 0) {
        topPx = Math.max(56, Math.round(rect.bottom + 10));
      }
    }
    banner.style.top = `${topPx}px`;
    banner.style.maxHeight = `calc(100vh - ${topPx + 16}px)`;
  }

  function syncVisualBannerPosition() {
    const banner = document.getElementById('a11y-visual-banner');
    if (banner && !banner.hidden) positionVisualBanner(banner);
  }

  function announce(message) {
    const el = document.getElementById('a11y-announcer');
    if (!el) return;
    const text = cleanText(message);
    if (!text) return;
    clearTimeout(announceTimer);
    el.textContent = '';
    announceTimer = setTimeout(() => {
      el.textContent = text;
    }, 30);
  }

  function notify(message, type = 'info', opts = {}) {
    const text = cleanText(message);
    if (!text) return;
    if (typeof handlers.onNotify === 'function' && !opts.skipToast) {
      handlers.onNotify(text, type);
    } else {
      announce(text);
      if (prefs.deafVisual) showVisualNotice(text, type, opts.source || 'NOTIFIKASI');
    }
  }

  function showVisualNotice(message, type = 'info', sourceLabel = 'NOTIFIKASI') {
    const banner = document.getElementById('a11y-visual-banner');
    if (!banner || !prefs.deafVisual) return;
    const tag = document.getElementById('a11y-visual-tag');
    const body = document.getElementById('a11y-visual-text');
    const time = document.getElementById('a11y-visual-time');

    const map = {
      error: 'PERINGATAN',
      success: 'BERHASIL',
      alert: 'PRIORITAS',
      chat: sourceLabel || 'ASISTEN SARI',
      info: sourceLabel || 'INFORMASI',
    };
    banner.dataset.type = type;
    if (tag) tag.textContent = map[type] || sourceLabel || 'INFORMASI';
    if (body) body.textContent = cleanText(message);
    if (time) {
      try {
        time.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch {
        time.textContent = '';
      }
    }
    positionVisualBanner(banner);
    banner.hidden = false;
    clearTimeout(bannerTimer);
    const waitMs = type === 'error' || type === 'alert' ? 9500 : 7000;
    bannerTimer = setTimeout(() => {
      banner.hidden = true;
    }, waitMs);
  }

  function hideVisualNotice() {
    clearTimeout(bannerTimer);
    const banner = document.getElementById('a11y-visual-banner');
    if (banner) banner.hidden = true;
  }

  function updateTranscript(text, statusLabel = 'Sari menjawab') {
    const wrap = document.getElementById('a11y-transcript-banner');
    const tag = document.getElementById('a11y-transcript-tag');
    const stateEl = document.getElementById('a11y-transcript-state');
    const textEl = document.getElementById('a11y-transcript-text');
    const cleaned = cleanText(text);
    if (tag) tag.textContent = 'TRANSKRIP VISUAL · SARI';
    if (stateEl) stateEl.textContent = statusLabel;
    if (textEl && cleaned) textEl.textContent = cleaned;
    if (wrap) wrap.hidden = !prefs.deafVisual;
    if (prefs.deafVisual && cleaned) {
      const isAlert = /kritis|menipis|lewat sla|perlu diperhatikan|error/i.test(cleaned);
      showVisualNotice(formatVisualSnippet(cleaned, 440), isAlert ? 'alert' : 'chat', isAlert ? 'SARI · PRIORITAS' : 'SARI · TRANSKRIP');
    }
  }

  function setTtsStatus(text) {
    const el = document.getElementById('a11y-tts-status');
    if (el) el.textContent = text;
  }

  function pickIndonesianVoice() {
    if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find((v) => /^id(-|_)?id$/i.test(v.lang))
      || voices.find((v) => /^id\b/i.test(v.lang))
      || null;
  }

  function stopSpeech(opts = {}) {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch { /* ignore */ }
    window.UlinAvatar?.stopSpeech?.();
    if (!opts.silent) setTtsStatus('Suara dihentikan.');
    if (opts.stopMic !== false) stopDictation({ silent: true });
  }

  function speakText(raw, opts = {}) {
    const text = cleanText(raw).slice(0, 680);
    if (!text) return false;
    if (prefs.deafVisual && !opts.force) {
      setTtsStatus('Suara otomatis nonaktif (Mode Visual Tunarungu).');
      return false;
    }
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      setTtsStatus('Browser tidak mendukung pembaca suara (Speech Synthesis).');
      if (opts.force) announce(`Pembaca suara tidak didukung browser ini. Ringkasan: ${text}`);
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = opts.rate || 0.98;
      const voice = pickIndonesianVoice();
      if (voice) u.voice = voice;
      u.onstart = () => setTtsStatus('Sedang membacakan teks (id-ID)...');
      u.onend = () => setTtsStatus('Pembacaan selesai.');
      u.onerror = () => setTtsStatus('Tidak dapat memutar suara di perangkat ini.');
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      setTtsStatus('Gagal memulai pembaca suara.');
      return false;
    }
  }

  function collectPageSummary() {
    const full = !document.getElementById('fullbleed-region')?.hidden;
    const parts = [];
    if (full) {
      const heroTitle = document.querySelector('#fullbleed-region h1, #fullbleed-region h2');
      const heroDesc = document.querySelector('#fullbleed-region .fig-hero-desc, #fullbleed-region p');
      if (heroTitle) parts.push(`Halaman ${cleanText(heroTitle.textContent)}.`);
      if (heroDesc) parts.push(cleanText(heroDesc.textContent));
    } else {
      const title = document.getElementById('banner-title')?.textContent;
      const sub = document.getElementById('banner-sub')?.textContent;
      const role = document.getElementById('banner-role-pill')?.textContent;
      if (title) parts.push(`Halaman ${cleanText(title)}.`);
      if (sub) parts.push(cleanText(sub));
      if (role) parts.push(`Peran aktif: ${cleanText(role)}.`);
      const kpis = Array.from(document.querySelectorAll('#workspace-content .kpi-box')).slice(0, 4);
      if (kpis.length) {
        const kpiText = kpis.map((k) => {
          const val = cleanText(k.querySelector('strong')?.textContent);
          const lbl = cleanText(k.querySelector('span')?.textContent);
          return val && lbl ? `${lbl} ${val}` : '';
        }).filter(Boolean).join(', ');
        if (kpiText) parts.push(`Ringkasan angka: ${kpiText}.`);
      }
      const firstH2 = document.querySelector('#workspace-content h2');
      if (firstH2 && parts.length < 4) parts.push(`Bagian utama: ${cleanText(firstH2.textContent)}.`);
    }
    if (!parts.length) parts.push('Halaman ULIN siap digunakan.');
    return parts.join(' ');
  }

  function readCurrentPage() {
    const summary = collectPageSummary();
    announce(summary);
    if (prefs.deafVisual) {
      showVisualNotice(summary, 'info', 'RINGKASAN HALAMAN');
      setTtsStatus('Mode Visual Tunarungu aktif: ringkasan ditampilkan secara visual.');
      return;
    }
    speakText(summary, { force: true });
  }

  function describeElement(el) {
    if (!el || el.closest('#a11y-announcer')) return '';
    if (el.id === 'btn-a11y-stop-tts') return '';
    const isSwitch = el.getAttribute('role') === 'switch';
    let label = cleanText(el.getAttribute('aria-label'));
    if (!label && isSwitch) {
      const strong = el.querySelector('.a11y-switch-copy strong');
      const desc = el.querySelector('.a11y-switch-copy small');
      label = [strong?.textContent, desc?.textContent].map(cleanText).filter(Boolean).join('. ');
    }
    if (!label && el.id && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) {
      const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lbl) label = cleanText(lbl.textContent);
    }
    if (!label) {
      label = cleanText(el.textContent || el.getAttribute('title') || el.getAttribute('placeholder'));
    }
    if (!label) return '';
    let roleHint = '';
    if (isSwitch) roleHint = el.getAttribute('aria-checked') === 'true' ? 'sakelar, aktif' : 'sakelar, mati';
    else if (el.getAttribute('role') === 'tab') roleHint = 'tab';
    else if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') roleHint = 'tombol';
    else if (el.tagName === 'A') roleHint = 'tautan';
    else if (el.tagName === 'SELECT') roleHint = 'pilihan';
    else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') roleHint = 'kolom isian';
    return roleHint ? `${label.slice(0, 140)}, ${roleHint}` : label.slice(0, 140);
  }

  function handleInteractiveRead(target) {
    if (!prefs.screenReader || prefs.deafVisual) return;
    const el = target && target.closest ? target.closest('button, a, select, input, textarea, [role="button"], [role="switch"], [role="tab"]') : null;
    if (!el || el.disabled) return;
    const now = Date.now();
    if (el === lastSpokenEl && now - lastSpokenAt < 900) return;
    const desc = describeElement(el);
    if (!desc) return;
    lastSpokenEl = el;
    lastSpokenAt = now;
    speakText(desc, { rate: 1.04 });
  }

  function updateReadingGuide(y) {
    const guide = document.getElementById('a11y-reading-guide');
    if (!guide) return;
    if (!prefs.readingGuide) {
      guide.hidden = true;
      return;
    }
    guide.hidden = false;
    const clamped = Math.max(0, Math.min(window.innerHeight - 40, y - 20));
    guideY = clamped;
    guide.style.top = `${Math.round(clamped)}px`;
  }

  function syncDom() {
    const root = document.documentElement;
    if (prefs.highContrast) root.setAttribute('data-a11y-contrast', 'aaa');
    else root.removeAttribute('data-a11y-contrast');

    root.setAttribute('data-a11y-scale', String(prefs.textScale));
    root.style.setProperty('--a11y-scale', String(prefs.textScale / 100));

    if (prefs.bigTargets) root.setAttribute('data-a11y-targets', 'big');
    else root.removeAttribute('data-a11y-targets');

    if (prefs.dyslexiaFont) root.setAttribute('data-a11y-dyslexia', 'true');
    else root.removeAttribute('data-a11y-dyslexia');

    if (prefs.readingGuide) root.setAttribute('data-a11y-guide', 'true');
    else root.removeAttribute('data-a11y-guide');

    if (prefs.reduceMotion) root.setAttribute('data-a11y-motion', 'reduce');
    else root.removeAttribute('data-a11y-motion');

    if (prefs.deafVisual) root.setAttribute('data-a11y-deaf', 'true');
    else root.removeAttribute('data-a11y-deaf');

    if (prefs.dictationEnabled) root.setAttribute('data-a11y-dictation', 'on');
    else root.removeAttribute('data-a11y-dictation');

    if (prefs.screenReader && !prefs.deafVisual) root.setAttribute('data-a11y-reader', 'on');
    else root.removeAttribute('data-a11y-reader');

    updateReadingGuide(guideY + 20);

    const transcript = document.getElementById('a11y-transcript-banner');
    if (transcript) transcript.hidden = !prefs.deafVisual;
    if (!prefs.deafVisual) {
      hideVisualNotice();
    } else {
      const banner = document.getElementById('a11y-visual-banner');
      if (banner && !banner.hidden) positionVisualBanner(banner);
    }

    if (prefs.deafVisual) {
      window.UlinAvatar?.setVoiceEnabled?.(false, { silent: true });
      stopSpeech({ silent: true, stopMic: false });
      setTtsStatus('Suara otomatis dimatikan karena Mode Visual Tunarungu aktif.');
    }
    window.UlinAvatar?.syncVoiceButton?.();
    window.UlinAvatar?.setReducedMotion?.(prefs.reduceMotion);

    const activeCount = countActiveOptions();
    const dot = document.getElementById('a11y-active-dot');
    if (dot) dot.hidden = activeCount === 0;

    const btnOpen = document.getElementById('btn-open-a11y');
    if (btnOpen) btnOpen.classList.toggle('is-active', activeCount > 0);

    const summaryEl = document.getElementById('a11y-summary-label');
    if (summaryEl) {
      if (prefs.preset === 'none') {
        summaryEl.textContent = 'Pengaturan standar aktif';
      } else if (PRESETS[prefs.preset]) {
        summaryEl.textContent = `Profil aktif: ${PRESETS[prefs.preset].label}`;
      } else {
        summaryEl.textContent = `Kustom (${activeCount} fitur aktif)`;
      }
    }

    document.querySelectorAll('[data-a11y-preset]').forEach((btn) => {
      const id = btn.getAttribute('data-a11y-preset');
      const active = prefs.preset === id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('[data-a11y-scale]').forEach((btn) => {
      const val = Number(btn.getAttribute('data-a11y-scale'));
      const active = prefs.textScale === val;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('[data-a11y-toggle]').forEach((btn) => {
      const key = btn.getAttribute('data-a11y-toggle');
      const on = Boolean(prefs[key]);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-checked', String(on));
      const stateTag = btn.querySelector('.a11y-switch-state');
      if (stateTag) stateTag.textContent = on ? 'Aktif' : 'Mati';
    });

    document.dispatchEvent(new CustomEvent('ulin:a11ychange', { detail: { ...prefs } }));
  }

  function applyPreset(presetId) {
    const def = PRESETS[presetId];
    if (!def) return;
    prefs = { ...DEFAULTS, ...def.values, preset: presetId };
    savePrefs();
    syncDom();
    const msg = `Mode disabilitas ${def.label} diaktifkan.`;
    notify(msg, 'success', { source: 'AKSESIBILITAS' });
    if (prefs.screenReader && !prefs.deafVisual) {
      speakText(msg, { force: true });
    }
  }

  function toggleOption(key) {
    if (!TOGGLE_KEYS.includes(key)) return;
    prefs[key] = !prefs[key];
    if (key === 'deafVisual' && prefs.deafVisual) {
      prefs.screenReader = false;
      stopSpeech({ silent: true, stopMic: false });
    }
    if (key === 'screenReader' && prefs.screenReader && prefs.deafVisual) {
      prefs.deafVisual = false;
    }
    savePrefs();
    syncDom();
    const label = TOGGLE_LABELS[key] || key;
    const msg = `${label} ${prefs[key] ? 'diaktifkan' : 'dimatikan'}.`;
    notify(msg, 'info', { source: 'AKSESIBILITAS' });
    if (key === 'screenReader' && prefs.screenReader) {
      speakText('Baca layar suara aktif. Klik atau sorot tombol untuk mendengarkan.', { force: true });
    } else if (key === 'screenReader' && !prefs.screenReader) {
      stopSpeech({ silent: false, stopMic: false });
    }
  }

  function setTextScale(scale) {
    const next = SCALE_VALUES.includes(Number(scale)) ? Number(scale) : 100;
    prefs.textScale = next;
    savePrefs();
    syncDom();
    notify(`Ukuran teks diatur ke ${next}%.`, 'info', { source: 'AKSESIBILITAS' });
  }

  function resetAll() {
    stopSpeech({ silent: true, stopMic: true });
    prefs = { ...DEFAULTS };
    savePrefs();
    syncDom();
    setTtsStatus('Siap membacakan halaman dalam Bahasa Indonesia (id-ID).');
    notify('Pengaturan aksesibilitas dikembalikan ke standar.', 'success', { source: 'AKSESIBILITAS' });
  }

  /* ---------- Drawer & Focus Trap ---------- */
  function getFocusable(container) {
    if (!container) return [];
    const sel = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(sel)).filter((el) => el.offsetParent !== null && !el.hidden);
  }

  function isDrawerOpen() {
    const drawer = document.getElementById('a11y-drawer');
    return Boolean(drawer && !drawer.hidden);
  }

  function openDrawer(triggerEl) {
    const drawer = document.getElementById('a11y-drawer');
    if (!drawer) return;
    lastTriggerEl = triggerEl || document.activeElement;
    drawer.hidden = false;
    const btn = document.getElementById('btn-open-a11y');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    syncDom();
    const closeBtn = document.getElementById('btn-close-a11y');
    if (closeBtn) closeBtn.focus();
    announce('Panel Mode Disabilitas dibuka. Tekan Escape untuk menutup.');
  }

  function closeDrawer() {
    const drawer = document.getElementById('a11y-drawer');
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    const btn = document.getElementById('btn-open-a11y');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      try { lastTriggerEl.focus(); } catch { /* ignore */ }
    } else if (btn) {
      btn.focus();
    }
    lastTriggerEl = null;
    announce('Panel Mode Disabilitas ditutup.');
  }

  function toggleDrawer(triggerEl) {
    if (isDrawerOpen()) closeDrawer();
    else openDrawer(triggerEl);
  }

  function trapFocus(e) {
    if (e.key !== 'Tab' || !isDrawerOpen()) return;
    const panel = document.querySelector('#a11y-drawer .a11y-panel');
    const items = getFocusable(panel);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (!panel.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ---------- Voice Dictation (SpeechRecognition id-ID) ---------- */
  function getRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function setMicUi(targetId, listening, statusText) {
    document.querySelectorAll(`[data-mic-target="${CSS.escape(targetId)}"]`).forEach((btn) => {
      btn.classList.toggle('is-listening', listening);
      btn.setAttribute('aria-pressed', String(listening));
      const lbl = btn.querySelector('.mic-label');
      if (lbl) lbl.textContent = listening ? 'Berhenti' : 'Dikte';
    });
    const statusEl = targetId === 'chat-input'
      ? document.getElementById('chat-mic-status')
      : document.querySelector(`[data-mic-status="${CSS.escape(targetId)}"]`);
    if (statusEl) {
      statusEl.hidden = !listening && !statusText;
      if (statusText) statusEl.textContent = statusText;
      else if (listening) statusEl.textContent = 'Mendengarkan... silakan bicara (id-ID).';
    }
  }

  function stopDictation(opts = {}) {
    const prevTarget = activeMicTargetId;
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch { /* ignore */ }
      activeRecognition = null;
    }
    if (prevTarget) {
      setMicUi(prevTarget, false, '');
      if (prevTarget === 'chat-input' && window.UlinAvatar?.getState?.() === 'listening') {
        window.UlinAvatar?.setState?.('idle');
      }
      if (!opts.silent) announce('Dikte suara dihentikan.');
    }
    activeMicTargetId = null;
  }

  function startDictation(targetId) {
    const input = document.getElementById(targetId);
    if (!input) return;

    if (activeMicTargetId === targetId) {
      stopDictation();
      return;
    }
    if (activeRecognition) {
      stopDictation({ silent: true });
    }

    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      const msg = 'Browser ini belum mendukung dikte suara. Gunakan Google Chrome atau Microsoft Edge terbaru, atau ketik manual.';
      setMicUi(targetId, false, '');
      notify(msg, 'info', { source: 'DIKTE SUARA' });
      return;
    }

    stopSpeech({ silent: true, stopMic: false });

    const rec = new Ctor();
    rec.lang = 'id-ID';
    rec.continuous = false;
    rec.interimResults = true;
    dictationBaseText = String(input.value || '').trim();
    activeMicTargetId = targetId;
    activeRecognition = rec;

    rec.onstart = () => {
      setMicUi(targetId, true, 'Mendengarkan... bicara dalam Bahasa Indonesia.');
      if (targetId === 'chat-input') {
        window.UlinAvatar?.setState?.('listening', { caption: 'Saya mendengarkan dikte suara Anda.' });
      }
      announce('Mendengarkan input suara Bahasa Indonesia.');
    };

    rec.onresult = (event) => {
      let finalChunk = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalChunk += ` ${transcript}`;
        else interim += ` ${transcript}`;
      }
      const combined = cleanText(`${dictationBaseText} ${finalChunk} ${interim}`);
      if (combined) {
        input.value = combined;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };

    rec.onerror = (event) => {
      const code = event?.error || '';
      const errMap = {
        'not-allowed': 'Izin mikrofon ditolak. Aktifkan izin mikrofon di browser untuk menggunakan dikte suara.',
        'service-not-allowed': 'Layanan dikte suara diblokir browser. Periksa izin mikrofon Anda.',
        'no-speech': 'Suara belum terdeteksi. Coba tekan mikrofon lagi dan bicara lebih jelas.',
        'audio-capture': 'Mikrofon tidak ditemukan pada perangkat ini.',
        network: 'Koneksi jaringan diperlukan untuk dikte suara di browser ini.',
      };
      const friendly = errMap[code] || 'Dikte suara belum berhasil. Silakan ulangi atau ketik manual.';
      notify(friendly, 'error', { source: 'DIKTE SUARA' });
    };

    rec.onend = () => {
      if (activeMicTargetId === targetId) {
        setMicUi(targetId, false, '');
        if (targetId === 'chat-input' && window.UlinAvatar?.getState?.() === 'listening') {
          window.UlinAvatar?.setState?.('idle');
        }
        activeMicTargetId = null;
        activeRecognition = null;
        input.focus();
      }
    };

    try {
      rec.start();
    } catch {
      stopDictation({ silent: true });
      notify('Tidak dapat memulai mikrofon saat ini. Pastikan tidak ada tab lain yang memakai mikrofon.', 'error', { source: 'DIKTE SUARA' });
    }
  }

  function bindDictation(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-mic-target]').forEach((btn) => {
      if (btn.dataset.micBound === '1') return;
      btn.dataset.micBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-mic-target');
        if (targetId) startDictation(targetId);
      });
    });
  }

  /* ---------- Initialization ---------- */
  function bindGlobalEvents() {
    const openBtn = document.getElementById('btn-open-a11y');
    if (openBtn) openBtn.addEventListener('click', () => toggleDrawer(openBtn));

    const closeBtn = document.getElementById('btn-close-a11y');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    const drawer = document.getElementById('a11y-drawer');
    if (drawer) {
      drawer.addEventListener('click', (e) => {
        if (e.target.id === 'a11y-drawer') closeDrawer();
      });
    }

    const visualClose = document.getElementById('btn-close-visual-banner');
    if (visualClose) visualClose.addEventListener('click', hideVisualNotice);

    const resetBtn = document.getElementById('btn-a11y-reset');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);

    const readBtn = document.getElementById('btn-a11y-read-page');
    if (readBtn) readBtn.addEventListener('click', readCurrentPage);

    const stopBtn = document.getElementById('btn-a11y-stop-tts');
    if (stopBtn) stopBtn.addEventListener('click', () => stopSpeech({ silent: false, stopMic: true }));

    document.querySelectorAll('[data-a11y-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.getAttribute('data-a11y-preset')));
    });

    document.querySelectorAll('[data-a11y-scale]').forEach((btn) => {
      btn.addEventListener('click', () => setTextScale(btn.getAttribute('data-a11y-scale')));
    });

    document.querySelectorAll('[data-a11y-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => toggleOption(btn.getAttribute('data-a11y-toggle')));
    });

    document.addEventListener('keydown', (e) => {
      trapFocus(e);

      if (e.key === 'Escape') {
        if (isDrawerOpen()) {
          e.preventDefault();
          e.stopPropagation();
          closeDrawer();
          return;
        }
        if (activeRecognition) {
          stopDictation();
          return;
        }
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const key = String(e.key || '').toLowerCase();
        const code = String(e.code || '');
        if (key === 'a' || code === 'KeyA') {
          e.preventDefault();
          toggleDrawer(document.getElementById('btn-open-a11y'));
        } else if (key === 'r' || code === 'KeyR') {
          e.preventDefault();
          readCurrentPage();
        } else if (key === 's' || code === 'KeyS') {
          e.preventDefault();
          stopSpeech({ silent: false, stopMic: true });
          announce('Suara dan dikte dihentikan.');
        } else {
          const digitMatch = code.match(/^Digit([1-6])$/);
          const digitKey = SHORTCUT_VIEWS[key] ? key : (digitMatch ? digitMatch[1] : null);
          if (digitKey && SHORTCUT_VIEWS[digitKey]) {
            e.preventDefault();
            const target = SHORTCUT_VIEWS[digitKey];
            if (typeof handlers.onNavigate === 'function') {
              handlers.onNavigate(target.view);
            }
          }
        }
      }
    }, true);

    window.addEventListener('pointermove', (e) => {
      if (prefs.readingGuide) updateReadingGuide(e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (prefs.readingGuide && e.touches?.[0]) {
        updateReadingGuide(e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('scroll', syncVisualBannerPosition, { passive: true });
    window.addEventListener('resize', syncVisualBannerPosition, { passive: true });

    document.addEventListener('focusin', (e) => {
      if (prefs.readingGuide && e.target && typeof e.target.getBoundingClientRect === 'function') {
        const rect = e.target.getBoundingClientRect();
        if (rect.height > 0 && rect.top >= 0 && rect.top <= window.innerHeight) {
          updateReadingGuide(rect.top + rect.height / 2);
        }
      }
      handleInteractiveRead(e.target);
    });

    document.addEventListener('click', (e) => {
      handleInteractiveRead(e.target);
    }, true);
  }

  function init() {
    bindGlobalEvents();
    bindDictation(document);
    syncDom();
  }

  window.UlinA11y = {
    init,
    setHandlers(next) {
      handlers = { ...handlers, ...(next || {}) };
    },
    openDrawer,
    closeDrawer,
    toggleDrawer,
    isDrawerOpen,
    applyPreset,
    toggleOption,
    setTextScale,
    resetAll,
    announce,
    showVisualNotice,
    hideVisualNotice,
    updateTranscript,
    speakText,
    readCurrentPage,
    stopSpeech,
    bindDictation,
    startDictation,
    stopDictation,
    isReducedMotion,
    isDeafVisual: () => Boolean(prefs.deafVisual),
    isDictationEnabled: () => Boolean(prefs.dictationEnabled),
    getPrefs: () => ({ ...prefs }),
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
