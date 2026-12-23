(() => {
  'use strict';

  const ROLES = [
    { id: 'warga', short: 'Warga', label: 'Warga / Pemohon', demoEmail: 'warga@resiligov.go.id' },
    { id: 'kelurahan', short: 'Kelurahan (L1)', label: 'Operator Kelurahan (L1)', demoEmail: 'rahma@resiligov.go.id' },
    { id: 'bpbd', short: 'BPBD / Dinas (L2)', label: 'Verifikator BPBD / Dinas (L2)', demoEmail: 'hendra@resiligov.go.id' },
    { id: 'petugas', short: 'Petugas Lapangan', label: 'Petugas Lapangan', demoEmail: 'timalpha@resiligov.go.id' },
    { id: 'pimpinan', short: 'Pimpinan / Publik', label: 'Pimpinan / Publik', demoEmail: 'pimpinan@resiligov.go.id' },
    { id: 'admin', short: 'Admin', label: 'Administrator Sistem', demoEmail: 'admin@resiligov.go.id' },
  ];

  const CATEGORIES = [
    { id: 'EVAKUASI', short: 'Evakuasi', label: 'Evakuasi & Ruang Aman', base: 45 },
    { id: 'LOGISTIK', short: 'Logistik & Sehat', label: 'Logistik & Kesehatan Darurat', base: 34 },
    { id: 'PEMULIHAN', short: 'Fasilitas', label: 'Pemulihan Akses & Fasilitas', base: 28 },
    { id: 'SURAT', short: 'Surat Darurat', label: 'Surat & Dispensasi Darurat', base: 16 },
  ];

  const DISASTERS = ['Banjir', 'Kabut Asap', 'Tanah Longsor', 'Angin Kencang / Pohon Tumbang', 'Kekeringan / Krisis Air', 'Gempa Bumi'];
  const DISTRICTS = [
    { name: 'Kel. Sukamaju', x: 155, y: 92 },
    { name: 'Kel. Cempaka Baru', x: 350, y: 78 },
    { name: 'Kel. Karanganyar', x: 485, y: 152 },
    { name: 'Kel. Harapan Jaya', x: 245, y: 185 },
    { name: 'Kel. Mekar Sari', x: 112, y: 215 },
    { name: 'Kel. Rawamangun', x: 392, y: 228 },
  ];
  const VULNERABLE = [
    { id: 'lansia', label: 'Lansia (60+)' },
    { id: 'balita', label: 'Balita / Anak' },
    { id: 'hamil', label: 'Ibu Hamil / Menyusui' },
    { id: 'disabilitas', label: 'Disabilitas' },
  ];
  const SEVERITIES = [
    { id: 'sedang', label: 'Sedang', bonus: 0 },
    { id: 'tinggi', label: 'Tinggi', bonus: 16 },
    { id: 'darurat', label: 'Darurat', bonus: 30 },
  ];
  const TEAMS = ['Tim Reaksi Cepat Alpha', 'Tim Reaksi Cepat Bravo', 'Unit Logistik & Kesehatan 01', 'Tim Sarana & Pemulihan PU', 'Relawan Siaga Kecamatan'];
  const PROMO_FLOW_LABELS = ['Lapor', 'Cek L1', 'BPBD', 'Bukti', 'Selesai'];
  const PROMO_CASES = [
    {
      tab: 'Banjir & Lansia',
      badge: 'Kritis · SLA 4 jam',
      title: 'Evakuasi Lansia Banjir',
      desc: 'Warga lapor genangan tinggi → otomatis prioritas Kritis → tim langsung ditugaskan.',
      category: 'EVAKUASI', disasterType: 'Banjir', severity: 'darurat', affectedCount: 15, vulnerableGroups: ['lansia'],
      highlightStep: 2,
    },
    {
      tab: 'Kabut Asap & Masker',
      badge: 'Stok Otomatis',
      title: 'Bantuan 25 Boks Masker N95',
      desc: 'BPBD menyetujui → stok posko tercek & berkurang otomatis tanpa hitung manual.',
      category: 'LOGISTIK', disasterType: 'Kabut Asap', severity: 'tinggi', affectedCount: 25, vulnerableGroups: ['balita'],
      highlightStep: 3,
    },
    {
      tab: 'Pohon Tumbang',
      badge: 'Wajib Foto Bukti',
      title: 'Buka Akses Jalan Utama',
      desc: 'Petugas wajib unggah foto bukti lapangan → warga konfirmasi sudah beres.',
      category: 'PEMULIHAN', disasterType: 'Angin Kencang / Pohon Tumbang', severity: 'tinggi', affectedCount: 30, vulnerableGroups: [],
      highlightStep: 4,
    },
  ];
  const STATUS_META = {
    DIAJUKAN: { label: 'Diajukan', badge: 'badge-info', step: 0, owner: 'kelurahan' },
    PERLU_REVISI: { label: 'Perlu Revisi', badge: 'badge-warning', step: 0, owner: 'warga' },
    PERSETUJUAN_L2: { label: 'Persetujuan BPBD', badge: 'badge-brand', step: 2, owner: 'bpbd' },
    DITUGASKAN: { label: 'Ditugaskan', badge: 'badge-info', step: 3, owner: 'petugas' },
    MENUNGGU_KONFIRMASI: { label: 'Menunggu Warga', badge: 'badge-warning', step: 4, owner: 'warga' },
    SELESAI: { label: 'Selesai', badge: 'badge-success', step: 5, owner: null },
    DITOLAK: { label: 'Ditolak', badge: 'badge-danger', step: -1, owner: null },
  };
  const VIEW_BANNERS = {
    dashboard: { title: 'Dashboard', sub: 'Ringkasan operasional, indikator SLA, dan pemantauan cepat.' },
    submit: { title: 'Pengajuan', sub: 'Formulir permohonan layanan darurat dengan skoring urgensi otomatis.' },
    queue: { title: 'Persetujuan', sub: 'Verifikasi berjenjang L1 Kelurahan → L2 BPBD / Dinas.' },
    map: { title: 'Peta Respons', sub: 'Sebaran titik kejadian aktif lintas kelurahan secara interaktif.' },
    execution: { title: 'Tindak Lanjut', sub: 'Pelaksanaan lapangan, foto bukti, konfirmasi warga & stok posko.' },
    tracking: { title: 'Pelacakan Permohonan', sub: 'Pencarian publik, statistik visual SVG, alur 6 tahap & SDG.' },
    audit: { title: 'Audit Trail', sub: 'Riwayat perubahan status kronologis & penyamaran privasi.' },
    settings: { title: 'Pengaturan', sub: 'Profil akun aktif, tampilan, perangkat, dan Admin Panel sistem.' },
  };
  const DEVICE_MODES = {
    desktop: { label: 'Penuh / Laptop', width: '100%' },
    macbook: { label: 'MacBook 14"', width: '1280px' },
    tablet: { label: 'Tablet / iPad', width: '768px' },
    iphone: { label: 'iPhone (390px)', width: '390px' },
    android: { label: 'Android (412px)', width: '412px' },
  };

  function triLogoSvg(size = 28) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 6 L41 36 C42.2 38 40.7 40.5 38.4 40.5 H26 L31 32 L21 14 Z" fill="#C97556"></path>
      <path d="M24 6 L7 36 C5.8 38 7.3 40.5 9.6 40.5 H22 L17 32 L27 14 Z" fill="#F1B49C"></path>
      <path d="M17 32 H38.4 C40.7 32 41.5 34.5 40.2 36.8 L37.8 40.5 H9.6 C7.5 40.5 6.8 38.4 8 36.6 Z" fill="#6F4C5A" fill-opacity="0.88"></path>
    </svg>`;
  }

  function loadJson(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } }
  function loadPref(key, fallback, allowed) { try { const v = localStorage.getItem(key); return allowed.includes(v) ? v : fallback; } catch { return fallback; } }
  function savePref(key, val) { try { localStorage.setItem(key, val); } catch { /* ignore */ } }

  const savedUser = loadJson('resiligov_user');
  const state = {
    view: 'landing',
    settingsTab: 'general',
    user: savedUser,
    role: savedUser?.role || 'warga',
    theme: loadPref('resiligov_theme', 'light', ['light', 'dark']),
    device: 'desktop',
    requests: [],
    resources: [],
    adminOverview: null,
    adminUsers: [],
    adminError: '',
    selectedDistrict: 'ALL',
    queueTab: 'mine',
    trackQuery: '',
    trackStatus: 'ALL',
    trackUrgency: 'ALL',
    auditQuery: '',
    auditStatus: 'ALL',
    selectedTicketId: null,
    pendingEvidenceUrl: '',
    tourActive: false,
    onboardingStep: 0,
    promoIndex: 0,
    promoStep: 0,
    promoPaused: false,
    promoCollapsed: loadPref('resiligov_profile_collapsed', '0', ['0', '1']) === '1',
    submit: { category: 'LOGISTIK', disasterType: 'Banjir', severity: 'tinggi', affectedCount: 10, vulnerableGroups: [], district: DISTRICTS[0].name },
    chatMessages: [{ who: 'bot', text: 'Halo! Saya Asisten Siaga ResiliGov.\nTanyakan kode tiket (mis. RGV-2026-002), stok posko, atau kondisi darurat.', source: 'ResiliGov Live Data Engine', actions: [] }],
  };

  function esc(val) {
    return String(val ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtDate(iso) {
    if (!iso) return '-';
    try { return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return iso; }
  }
  function maskName(n) {
    const p = String(n || '').trim().split(/\s+/).filter(Boolean);
    return p.length ? p.map((s) => s.length <= 2 ? s[0] + '*' : s[0] + '*'.repeat(Math.min(4, s.length - 1))).join(' ') : 'Warga';
  }
  function maskPhone(ph) {
    const d = String(ph || '').replace(/\D/g, '');
    return d.length < 6 ? '08**-****-****' : `${d.slice(0, 4)}-****-${d.slice(-3)}`;
  }
  function roleObj(id) { return ROLES.find((r) => r.id === id) || ROLES[0]; }
  function isActionRequired(item, role) { return Boolean(STATUS_META[item.status] && STATUS_META[item.status].owner === role); }
  function toast(msg, type = 'info') {
    const box = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }
  function calcUrgency(catId, count, vulns, sevId) {
    const cat = CATEGORIES.find((c) => c.id === catId) || CATEGORIES[1];
    const sev = SEVERITIES.find((s) => s.id === sevId) || SEVERITIES[0];
    const n = Math.max(1, Number(count) || 1);
    let score = cat.base + sev.bonus;
    const reasons = [`${cat.label} (+${cat.base})`];
    if (sev.bonus > 0) reasons.push(`Keparahan ${sev.label} (+${sev.bonus})`);
    const pb = n >= 50 ? 20 : n >= 15 ? 14 : n >= 5 ? 8 : 3;
    score += pb; reasons.push(`${n} jiwa (+${pb})`);
    if (vulns.length) { const vb = Math.min(20, vulns.length * 7); score += vb; reasons.push(`${vulns.length} kelompok rentan (+${vb})`); }
    score = Math.min(100, score);
    if (score >= 75) return { score, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#e11d48', badge: 'badge-danger', reasons };
    if (score >= 52) return { score, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#d97706', badge: 'badge-warning', reasons };
    return { score, level: 'SEDANG', label: 'Sedang', slaHours: 24, barColor: '#2563eb', badge: 'badge-info', reasons };
  }
  function svgGauge(score, color, label) {
    const r = 40; const c = Math.PI * r;
    const filled = (Math.min(100, Math.max(0, Number(score) || 0)) / 100) * c;
    return `<div class="gauge"><svg viewBox="0 0 100 58"><path d="M10 52 A40 40 0 0 1 90 52" fill="none" stroke="var(--border-subtle)" stroke-width="10" stroke-linecap="round"></path><path d="M10 52 A40 40 0 0 1 90 52" fill="none" stroke="${esc(color || '#c97556')}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${filled} ${c}"></path></svg><div class="gauge-num">${esc(score)}</div>${label ? `<div class="gauge-label">${esc(label)}</div>` : ''}</div>`;
  }
  function svgDonut(segments, centerLabel) {
    const sum = segments.reduce((a, s) => a + s.value, 0);
    const total = sum || 1;
    const r = 52; const c = 2 * Math.PI * r; let offset = 0;
    const arcs = segments.filter((s) => s.value > 0).map((s) => {
      const len = (s.value / total) * c;
      const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${s.color}" stroke-width="16" stroke-dasharray="${Math.max(0, len - 3)} ${c - len + 3}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)"></circle>`;
      offset += len; return el;
    }).join('');
    return `<div class="donut-wrap"><svg viewBox="0 0 140 140" class="donut"><circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="16"></circle>${arcs}<text x="70" y="66" text-anchor="middle" class="donut-num">${sum}</text><text x="70" y="86" text-anchor="middle" class="donut-cap">${esc(centerLabel)}</text></svg><ul class="donut-legend">${segments.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<strong>${s.value}</strong></li>`).join('')}</ul></div>`;
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(opts.headers || {}) }, ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || (data.errors ? Object.values(data.errors).flat()[0] : `HTTP ${res.status}`));
    return data;
  }

  async function loadAll() {
    try {
      const [reqs, resources] = await Promise.all([
        api(`/api/requests?role=${encodeURIComponent(state.role)}`),
        api('/api/resources'),
      ]);
      state.requests = Array.isArray(reqs) ? reqs : [];
      state.resources = Array.isArray(resources) ? resources : [];
      const pill = document.getElementById('conn-pill');
      if (pill) { pill.className = 'conn-pill api'; pill.textContent = 'API Laravel'; }
    } catch (e) {
      const pill = document.getElementById('conn-pill');
      if (pill) { pill.className = 'conn-pill local'; pill.textContent = 'Terputus'; }
      toast(`Gagal memuat API: ${e.message}`, 'error');
    }
    if (state.view === 'settings' && state.settingsTab === 'admin') {
      await loadAdminData();
    }
    syncChrome();
    renderView();
  }

  async function loadAdminData() {
    state.adminError = '';
    try {
      const [ov, users] = await Promise.all([
        api(`/api/admin/overview?roleId=${encodeURIComponent(state.role)}`),
        api(`/api/admin/users?roleId=${encodeURIComponent(state.role)}`),
      ]);
      state.adminOverview = ov;
      state.adminUsers = Array.isArray(users) ? users : [];
    } catch (e) {
      state.adminOverview = null;
      state.adminUsers = [];
      state.adminError = e.message;
    }
  }

  function applyPrefs() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('theme-label').textContent = state.theme === 'dark' ? 'Terang' : 'Gelap';
    document.getElementById('theme-icon-moon').hidden = state.theme === 'dark';
    document.getElementById('theme-icon-sun').hidden = state.theme !== 'dark';
    const stage = document.getElementById('device-stage');
    const bar = document.getElementById('device-stage-bar');
    const shell = document.getElementById('app-shell');
    const mode = DEVICE_MODES[state.device] || DEVICE_MODES.desktop;
    const framed = state.device !== 'desktop';
    stage.className = framed ? `device-stage-root is-framed device-${state.device}` : 'device-stage-root';
    bar.hidden = !framed;
    shell.className = framed ? 'app-shell app-shell-framed' : 'app-shell';
    shell.style.maxWidth = framed ? mode.width : '';
    document.getElementById('device-stage-label').textContent = mode.label;
    document.getElementById('device-stage-width').textContent = mode.width;
    document.getElementById('device-select').value = state.device;
  }

  function syncChrome() {
    const r = roleObj(state.role);
    const pending = state.requests.filter((t) => isActionRequired(t, state.role)).length;
    const full = state.view === 'landing' || state.view === 'auth' || state.view === 'register';
    document.getElementById('fullbleed-region').hidden = !full;
    document.getElementById('workspace-layout').hidden = full;
    document.getElementById('role-select').value = state.role;
    document.getElementById('mobile-role-chip').textContent = r.short;
    document.getElementById('banner-role-pill').textContent = state.user ? `${state.user.name} (${r.short})` : r.label;
    const badge = document.getElementById('sidebar-queue-count');
    badge.textContent = String(pending);
    badge.hidden = pending === 0;
    document.querySelectorAll('.utility-strip [data-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === state.view && !(state.view === 'settings' && state.settingsTab === 'admin'));
    });
    document.getElementById('btn-util-admin').classList.toggle('active', state.view === 'settings' && state.settingsTab === 'admin');
    document.querySelectorAll('.figma-sidebar .nav-item[data-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === state.view);
    });
    if (!full) {
      const info = VIEW_BANNERS[state.view] || VIEW_BANNERS.dashboard;
      document.getElementById('banner-title').textContent = state.view === 'settings' && state.settingsTab === 'admin' ? 'Admin Panel' : info.title;
      document.getElementById('banner-sub').textContent = state.view === 'settings' && state.settingsTab === 'admin' ? 'Kelola akun pengguna, peran sistem, dan pemantauan layanan.' : info.sub;
    }
    renderNotifications();
  }

  function renderNotifications() {
    const badge = document.getElementById('notif-count');
    const panel = document.getElementById('notif-panel');
    if (!badge || !panel) return;
    const alerts = [];
    state.requests.forEach((r) => {
      if (r.sla?.overdue) alerts.push({ type: 'ticket', id: r.id, title: `Lewat SLA: ${r.id}`, sub: `${r.district} · ${r.sla.label}` });
      else if (r.urgency?.level === 'KRITIS' && r.status !== 'SELESAI' && r.status !== 'DITOLAK') {
        alerts.push({ type: 'ticket', id: r.id, title: `Kritis Aktif: ${r.id}`, sub: `${r.district} · Skor ${r.urgency.score}/100` });
      }
    });
    state.resources.forEach((res) => {
      const pct = Math.round((res.stock / Math.max(1, res.capacity)) * 100);
      if (pct <= 30) alerts.push({ type: 'stock', title: `Stok Menipis: ${res.name}`, sub: `Sisa ${res.stock} ${res.unit} (${pct}%)` });
    });
    badge.textContent = String(alerts.length);
    badge.hidden = alerts.length === 0;
    panel.innerHTML = `<div class="notif-head">Peringatan SLA &amp; Stok (${alerts.length})</div>`
      + (alerts.length
        ? alerts.slice(0, 8).map((a) => `<button type="button" class="notif-item" ${a.type === 'ticket' ? `data-notif-ticket="${esc(a.id)}"` : 'data-notif-stock="1"'}><strong>${esc(a.title)}</strong><small>${esc(a.sub)}</small></button>`).join('')
        : '<div style="padding:14px;font-size:12.5px;color:var(--text-muted)">Semua SLA dan stok posko aman.</div>');
    panel.querySelectorAll('[data-notif-ticket]').forEach((b) => b.addEventListener('click', () => {
      panel.hidden = true;
      document.getElementById('btn-notif-bell').setAttribute('aria-expanded', 'false');
      openTicket(b.getAttribute('data-notif-ticket'));
    }));
    panel.querySelectorAll('[data-notif-stock]').forEach((b) => b.addEventListener('click', () => {
      panel.hidden = true;
      document.getElementById('btn-notif-bell').setAttribute('aria-expanded', 'false');
      navigate('execution');
    }));
  }

  const TOUR_STEPS = [
    {
      title: '1. Klik Menu "Pengajuan"',
      desc: 'Langkah pertama untuk minta bantuan: klik tombol <strong>Pengajuan</strong> yang menyala di samping ini.',
      cue: '👉 Klik menu "Pengajuan" yang menyala',
      selector: '.figma-sidebar [data-view="submit"]',
      view: 'dashboard',
      openSidebarIfNarrow: true,
    },
    {
      title: '2. Pilih Jenis Bantuan',
      desc: 'Sekarang klik salah satu <strong>kotak jenis bantuan</strong> (misalnya Evakuasi atau Logistik). Nilai prioritas di kanan akan langsung berubah otomatis!',
      cue: '👉 Klik salah satu jenis bantuan',
      selector: '.cat-picker',
      view: 'submit',
    },
    {
      title: '3. Isi Singkat & Kirim Kartu',
      desc: 'Isi judul, nama, nomor HP, alamat, dan cerita singkat — atau klik tombol bantu di bawah — lalu tekan <strong>Kirim Permohonan</strong> untuk membuat kartu tiket Anda.',
      cue: '👉 Tekan tombol "Kirim Permohonan" yang menyala',
      selector: '#btn-submit-request',
      view: 'submit',
      helper: 'fill-sample',
    },
    {
      title: '4. Ini Kartu Tiket Anda',
      desc: 'Kapan saja ingin cek status, lihat foto bukti, atau cetak PDF, cukup <strong>klik kartu tiket yang menyala ini</strong>.',
      cue: '👉 Klik kartu tiket (atau tekan Lanjut →)',
      selector: '.ticket-row',
      view: 'dashboard',
    },
    {
      title: '5. Ada Chatbox Asisten Siaga!',
      desc: 'Kalau bingung atau malas mengisi formulir, <strong>klik tombol Asisten yang menyala di pojok kanan bawah</strong>! Anda bisa langsung bertanya seperti chat WhatsApp biasa.',
      cue: '👉 Klik tombol "Asisten" di pojok kanan bawah',
      selector: '#btn-open-chat',
      isChatStep: true,
    },
  ];

  function positionTour() {
    if (!state.tourActive) return;
    const step = TOUR_STEPS[state.onboardingStep];
    if (!step) return;
    const hl = document.getElementById('tour-highlight');
    const pop = document.getElementById('tour-popover');
    if (!hl || !pop) return;

    const target = document.querySelector(step.selector);
    if (!target || target.offsetParent === null) {
      hl.style.width = '0px';
      hl.style.height = '0px';
      hl.style.top = '-999px';
      hl.style.left = '-999px';
      pop.style.left = `${Math.max(12, Math.round((window.innerWidth - pop.offsetWidth) / 2))}px`;
      pop.style.top = `${Math.max(12, Math.round((window.innerHeight - pop.offsetHeight) / 2))}px`;
      return;
    }

    const r = target.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const width = Math.min(window.innerWidth - left - 4, r.width + pad * 2);
    const height = Math.min(window.innerHeight - top - 4, r.height + pad * 2);
    hl.style.top = `${top}px`;
    hl.style.left = `${left}px`;
    hl.style.width = `${width}px`;
    hl.style.height = `${height}px`;

    const pw = pop.offsetWidth || 340;
    const ph = pop.offsetHeight || 220;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let pLeft = r.left;
    let pTop = r.bottom + 16;

    if (step.isChatStep) {
      pLeft = vw - pw - 20;
      pTop = r.top - ph - 22;
    } else if (r.right + pw + 24 < vw && r.left < 280) {
      pLeft = r.right + 18;
      pTop = r.top;
    } else if (pTop + ph > vh - 14) {
      pTop = r.top - ph - 16;
    }
    if (pTop < 12) pTop = 12;
    if (pTop + ph > vh - 12) pTop = Math.max(12, vh - ph - 12);
    if (pLeft + pw > vw - 12) pLeft = vw - pw - 12;
    if (pLeft < 12) pLeft = 12;
    pop.style.left = `${Math.round(pLeft)}px`;
    pop.style.top = `${Math.round(pTop)}px`;
  }

  function showTourStep(idx) {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
    state.onboardingStep = clamped;
    const step = TOUR_STEPS[clamped];

    if (step.isChatStep) {
      document.getElementById('ticket-drawer').hidden = true;
    }
    if (step.view && state.view !== step.view) {
      state.view = step.view;
      syncChrome();
      renderView();
    }
    if (step.openSidebarIfNarrow && (window.innerWidth <= 980 || ['tablet', 'iphone', 'android'].includes(state.device))) {
      document.getElementById('figma-sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').hidden = false;
    } else if (!step.openSidebarIfNarrow) {
      closeSidebar();
    }

    document.getElementById('tour-step-label').textContent = `Langkah ${clamped + 1} dari ${TOUR_STEPS.length}`;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-desc').innerHTML = step.desc;
    document.getElementById('tour-cue').textContent = step.cue;
    document.getElementById('tour-dots').innerHTML = TOUR_STEPS.map((_, i) => `<span class="tour-dot ${i < clamped ? 'done' : i === clamped ? 'active' : ''}"></span>`).join('');
    document.getElementById('btn-tour-prev').hidden = clamped === 0;
    document.getElementById('btn-tour-next').textContent = clamped === TOUR_STEPS.length - 1 ? 'Buka Chatbox →' : 'Lanjut →';

    const helperBox = document.getElementById('tour-helper');
    if (step.helper === 'fill-sample') {
      helperBox.innerHTML = '<button type="button" class="btn btn-secondary btn-sm" id="btn-tour-fill-sample" style="width:100%">✨ Isi Contoh Otomatis</button>';
      document.getElementById('btn-tour-fill-sample').addEventListener('click', () => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        setVal('f-title', 'Butuh bantuan logistik air bersih RT 04');
        setVal('f-name', state.user?.name || 'Budi Santoso');
        setVal('f-phone', '081234567890');
        setVal('f-address', 'Jl. Melati No. 12 RT 04');
        setVal('f-desc', 'Air bersih di rumah warga terdampak genangan sehingga butuh bantuan segera.');
        toast('Contoh formulir sudah terisi — silakan klik Kirim Permohonan!', 'success');
        setTimeout(positionTour, 60);
      });
    } else {
      helperBox.innerHTML = '';
    }

    document.getElementById('btn-open-chat').classList.toggle('spotlight', Boolean(step.isChatStep));
    const target = document.querySelector(step.selector);
    if (target && !step.isChatStep) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(positionTour, 90);
    setTimeout(positionTour, 360);
  }

  function openOnboarding(startStep = 0) {
    state.tourActive = true;
    document.getElementById('tour-dont-show').checked = loadPref('resiligov_tutorial_done', '0', ['0', '1']) === '1';
    document.getElementById('tour-layer').hidden = false;
    showTourStep(startStep);
  }

  function maybeOpenOnboarding() {
    if (loadPref('resiligov_tutorial_done', '0', ['0', '1']) !== '1') {
      setTimeout(() => openOnboarding(0), 250);
    }
  }

  function closeOnboarding() {
    state.tourActive = false;
    savePref('resiligov_tutorial_done', document.getElementById('tour-dont-show').checked ? '1' : '0');
    document.getElementById('tour-layer').hidden = true;
    document.getElementById('btn-open-chat').classList.remove('spotlight');
  }

  function closeSidebar() {
    document.getElementById('figma-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').hidden = true;
  }
  async function navigate(view) {
    state.view = view;
    closeSidebar();
    if (view === 'settings' && state.settingsTab === 'admin') await loadAdminData();
    syncChrome();
    renderView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTicketRow(item) {
    const meta = STATUS_META[item.status] || { label: item.status, badge: 'badge-neutral', step: 0 };
    const urg = item.urgency || { score: 0, label: 'Sedang', badge: 'badge-info', barColor: '#2563eb' };
    const sla = item.sla || { label: '-', overdue: false };
    const dots = [0, 1, 2, 3, 4, 5].map((i) => `<span class="mini-dot ${i < meta.step ? 'done' : i === meta.step ? 'now' : ''}"></span>`).join('');
    return `
      <button type="button" class="ticket-row" data-open-ticket="${esc(item.id)}">
        <div>
          <div class="ticket-top">
            <span class="ticket-code">${esc(item.id)}</span>
            <span class="badge ${esc(meta.badge)}">${esc(meta.label)}</span>
            <span class="badge ${esc(urg.badge)}">${esc(urg.label)}</span>
            <span class="badge ${sla.overdue ? 'badge-danger' : 'badge-neutral'}">${esc(sla.label)}</span>
          </div>
          <div class="ticket-title">${esc(item.title)}</div>
          <div class="ticket-meta"><span>${esc(item.district)}</span><span>· ${esc(item.disasterType)}</span><span>· ${esc(item.affectedCount)} jiwa</span></div>
          <div class="mini-stepper" aria-hidden="true">${dots}</div>
        </div>
        ${svgGauge(urg.score, urg.barColor, urg.label)}
      </button>`;
  }

  function renderMapSvg() {
    const pins = DISTRICTS.map((d) => {
      const items = state.requests.filter((r) => r.district === d.name && r.status !== 'SELESAI' && r.status !== 'DITOLAK');
      const hasCrit = items.some((r) => r.urgency?.level === 'KRITIS');
      const hasHigh = items.some((r) => r.urgency?.level === 'TINGGI');
      const color = hasCrit ? '#e5534b' : hasHigh ? '#f59e0b' : items.length ? '#38bdf8' : '#7b6a75';
      const selected = state.selectedDistrict === d.name;
      return `
        <g class="map-pin" data-map-district="${esc(d.name)}" role="button" tabindex="0">
          ${items.length ? `<circle cx="${d.x}" cy="${d.y}" r="14" fill="${color}" opacity="0.35" class="map-pin-ring"></circle>` : ''}
          <circle cx="${d.x}" cy="${d.y}" r="${selected ? 13 : 10}" fill="${color}" stroke="#fff" stroke-width="${selected ? 3 : 2}"></circle>
          <text x="${d.x}" y="${d.y + 4}" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">${items.length}</text>
          <rect x="${d.x - 52}" y="${d.y + 15}" width="104" height="19" rx="5" fill="rgba(27,18,24,0.9)" stroke="${selected ? '#c97556' : 'rgba(255,255,255,0.16)'}"></rect>
          <text x="${d.x}" y="${d.y + 28}" text-anchor="middle" fill="#faf2ec" font-size="9.5" font-weight="600">${esc(d.name.replace('Kel. ', ''))}</text>
        </g>`;
    }).join('');
    return `
      <svg viewBox="0 0 600 290" class="map-svg" role="img" aria-label="Peta respons wilayah">
        <defs><pattern id="rg-grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M 38 0 L 0 0 0 38" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"></path></pattern></defs>
        <rect width="600" height="290" fill="url(#rg-grid)"></rect>
        <path d="M0 140 Q170 95 310 150 T600 132" fill="none" stroke="rgba(201,117,86,0.28)" stroke-width="5"></path>
        <path d="M80 0 Q190 120 260 290" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4"></path>
        <path d="M350 0 Q385 150 420 290" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="3"></path>
        <path d="M0 225 Q240 205 600 240" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3"></path>
        ${pins}
      </svg>`;
  }

  /* ---------- FIGMA BERANDA PUBLIK ---------- */
  function renderLanding() {
    const total = state.requests.length;
    const active = state.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK');
    const overdue = state.requests.filter((r) => r.sla?.overdue).length;
    const sla = total ? Math.round(((total - overdue) / total) * 100) : 100;
    const feed = active.slice(0, 3).map((r, i) => `
      <div class="fig-feed-item"><span class="fig-feed-dot">${i + 1}</span><div><strong>${esc(r.id)}</strong><br><small style="color:#7a6670">${esc(r.district)}</small></div></div>`).join('');

    return `
      <div class="fig-landing">
        <nav class="fig-land-nav">
          <button type="button" class="fig-land-brand" data-go="landing">${triLogoSvg(28)} <span>ResiliGov</span></button>
          <div class="fig-land-links">
            <button type="button" class="active" data-go="landing">Beranda</button>
            <button type="button" data-go="tracking">Fitur</button>
            <button type="button" data-go="map">Tentang</button>
            <button type="button" data-go="auth">FAQ</button>
          </div>
          <button type="button" class="btn btn-plum btn-sm" data-go="auth">Mulai Sekarang →</button>
        </nav>

        <section class="fig-hero">
          <div class="fig-hero-arc" aria-hidden="true"></div>
          <div class="fig-hero-glow" aria-hidden="true"></div>
          <div class="fig-hero-inner">
            <div>
              <div class="fig-pill-tag">● Platform Siaga Bencana · Live API</div>
              <h1 class="fig-hero-title">Siaga Saat<br><em>Dibutuhkan.</em></h1>
              <p class="fig-hero-desc">ResiliGov membantu warga dan instansi mengelola permohonan layanan darurat, memantau respons lintas wilayah, dan memastikan bantuan tepat sasaran secara transparan dan real-time.</p>
              <div class="fig-hero-cta">
                <button type="button" class="btn btn-primary btn-lg" data-go="submit">Ajukan Layanan →</button>
                <button type="button" class="fig-demo-link" data-go="dashboard">Lihat Demo <span>→</span></button>
              </div>
            </div>
            <div class="fig-mock-window">
              <div class="fig-mock-side">
                <strong>ResiliGov</strong>
                <span class="on">Dashboard</span>
                <span>Pengajuan</span>
                <span>Persetujuan</span>
                <span>Peta Respons</span>
                <span>Audit Trail</span>
              </div>
              <div class="fig-mock-main">
                <div class="fig-mock-kpis">
                  <div class="fig-mock-kpi"><strong>${total}</strong><small>Total Tiket</small></div>
                  <div class="fig-mock-kpi"><strong>${active.length}</strong><small>Aktif Diproses</small></div>
                  <div class="fig-mock-kpi"><strong>${sla}%</strong><small>Kepatuhan SLA</small></div>
                </div>
                <div class="fig-mock-body">
                  <div class="fig-mock-map">Peta Respons Live · ${active.length} titik aktif</div>
                  <div class="fig-mock-feed"><strong>Aktivitas Terbaru</strong>${feed || '<small>Menunggu data...</small>'}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="fig-features-band">
          <div class="fig-features-wave" aria-hidden="true"></div>
          <div class="fig-features-inner">
            <div class="fig-feat">
              <span class="fig-feat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
              <strong>Smart Request Routing</strong>
              <span>Skoring urgensi &amp; target SLA otomatis berjenjang L1 hingga L2.</span>
            </div>
            <div class="fig-feat">
              <span class="fig-feat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
              <strong>Pelacakan Transparan</strong>
              <span>Bukti foto lapangan, konfirmasi warga, dan audit trail terbuka.</span>
            </div>
            <div class="fig-feat">
              <span class="fig-feat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
              <strong>Keputusan Berbasis Data</strong>
              <span>Pantau stok posko atomik &amp; kepatuhan SLA lintas kelurahan.</span>
            </div>
            <div class="fig-org-block">
              <small>Satu alur untuk seluruh organisasi</small>
              <div class="fig-org-row">
                <span class="fig-org-num">4</span>
                <div class="fig-avatar-stack">
                  <span class="fig-avatar av-pm">PM</span>
                  <span class="fig-avatar av-v1">V1</span>
                  <span class="fig-avatar av-p2">P2</span>
                  <span class="fig-avatar av-pt">PT</span>
                </div>
              </div>
              <small style="margin-top:5px;color:var(--text-muted);font-weight:500">Peran pengguna utama (+ Admin)</small>
            </div>
          </div>
        </section>
      </div>`;
  }

  /* ---------- FIGMA LOGIN & REGISTER SPLIT ---------- */
  function socialButtonsHtml(labelPrefix) {
    return `
      <div class="auth-divider">atau ${labelPrefix} cepat dengan</div>
      <div class="social-row">
        <button type="button" class="social-btn" data-social="google">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"/></svg>
          Google
        </button>
        <button type="button" class="social-btn" data-social="facebook">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>
          Facebook
        </button>
      </div>`;
  }

  function renderAuth() {
    return `
      <div class="auth-split">
        <div class="auth-left">
          <div class="auth-left-arc" aria-hidden="true"></div>
          <div class="auth-left-photo"><img src="/images/hero-ops.jpg" alt="Operasional layanan darurat"></div>
          <div class="auth-left-copy">
            <h1>Siaga Saat Dibutuhkan.</h1>
            <p>Permohonan, persetujuan, dan tindak lanjut darurat dalam satu ruang terpusat.</p>
          </div>
        </div>
        <div class="auth-right">
          <div class="auth-form-wrap">
            <div class="auth-brand">${triLogoSvg(28)} <span>ResiliGov</span></div>
            <h2 class="auth-heading">Selamat Datang Kembali</h2>
            <p class="auth-sub">Gunakan email atau username akun Anda.</p>
            <form id="login-form">
              <div class="form-group">
                <label class="form-label" for="login-id">Email atau Username</label>
                <input id="login-id" class="input" required placeholder="rahma@resiligov.go.id atau rahma" autocomplete="username">
              </div>
              <div class="form-group">
                <label class="form-label" for="login-pw">Kata Sandi</label>
                <div class="pw-wrap">
                  <input id="login-pw" type="password" class="input" required placeholder="••••••••" autocomplete="current-password" style="padding-right:76px">
                  <button type="button" class="pw-toggle" data-toggle-pw="login-pw">Tampilkan</button>
                </div>
              </div>
              <div class="auth-row-between">
                <label style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" checked style="accent-color:var(--terra-500)"> Ingat saya</label>
                <button type="button" id="btn-forgot-pw">Lupa kata sandi?</button>
              </div>
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%">Masuk</button>
            </form>
            ${socialButtonsHtml('masuk')}
            <div class="auth-switch">Belum punya akun? <button type="button" data-go="register">Daftar</button></div>
            <div class="demo-fill-box">
              <small>Isi cepat akun demo (sandi: <strong>resiligov2026</strong>):</small>
              <div class="demo-chip-row">
                ${ROLES.map((r) => `<button type="button" class="chip-btn" data-fill-demo="${esc(r.demoEmail)}">${esc(r.short)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderRegister() {
    return `
      <div class="auth-split">
        <div class="auth-left">
          <div class="auth-left-arc" aria-hidden="true"></div>
          <div class="auth-left-photo"><img src="/images/hero-ops.jpg" alt="Pendaftaran akun ResiliGov"></div>
          <div class="auth-left-copy">
            <h1>Bergabung dengan ResiliGov.</h1>
            <p>Buat akun warga atau petugas untuk mengajukan, memverifikasi, dan memantau bantuan darurat.</p>
          </div>
        </div>
        <div class="auth-right">
          <div class="auth-form-wrap">
            <div class="auth-brand">${triLogoSvg(28)} <span>ResiliGov</span></div>
            <h2 class="auth-heading">Buat Akun Baru</h2>
            <p class="auth-sub">Daftar gratis untuk mengakses layanan darurat ResiliGov.</p>
            <form id="register-form">
              <div class="form-group">
                <label class="form-label" for="reg-name">Nama Lengkap</label>
                <input id="reg-name" class="input" required minlength="3" placeholder="Nama lengkap Anda">
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label" for="reg-user">Username</label>
                  <input id="reg-user" class="input" required minlength="3" placeholder="budi_santoso">
                </div>
                <div class="form-group">
                  <label class="form-label" for="reg-role">Peran</label>
                  <select id="reg-role" class="select">
                    ${ROLES.map((r) => `<option value="${r.id}">${esc(r.short)}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-email">Email</label>
                <input id="reg-email" type="email" class="input" required placeholder="nama@email.com">
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label" for="reg-pw">Kata Sandi</label>
                  <input id="reg-pw" type="password" class="input" required minlength="6" placeholder="Min. 6 karakter">
                </div>
                <div class="form-group">
                  <label class="form-label" for="reg-pw2">Konfirmasi</label>
                  <input id="reg-pw2" type="password" class="input" required minlength="6" placeholder="Ulangi sandi">
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%">Daftar Akun</button>
            </form>
            ${socialButtonsHtml('daftar')}
            <div class="auth-switch">Sudah punya akun? <button type="button" data-go="auth">Masuk</button></div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- WORKSPACE VIEWS ---------- */
  function renderPromoPanel() {
    const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
    const pct = Math.round(((state.promoStep + 1) / PROMO_FLOW_LABELS.length) * 100);
    const nodes = PROMO_FLOW_LABELS.map((lbl, i) => {
      const cls = i < state.promoStep ? 'done' : i === state.promoStep ? 'now' : '';
      return `<div class="promo-node ${cls}" data-promo-node="${i}"><span>${i < state.promoStep ? '✓' : i + 1}</span>${esc(lbl)}</div>`;
    }).join('');
    return `
      <section id="resili-promo-card" class="promo-card" aria-label="Profil singkat dan simulasi ResiliGov">
        <div class="promo-head">
          <div class="promo-brand">
            <span class="promo-pulse-badge" aria-hidden="true">${triLogoSvg(22)}</span>
            <div>
              <h2 class="promo-title">Apa itu ResiliGov?</h2>
              <p class="promo-tagline">Layanan darurat satu pintu: <strong>Lapor → Dicek → Dibantu → Bukti Foto → Anda Konfirmasi.</strong></p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="promo-live-pill"><i class="promo-live-dot"></i> Simulasi Live</span>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-promo-toggle">${state.promoCollapsed ? 'Tampilkan' : 'Sembunyikan'}</button>
          </div>
        </div>
        ${state.promoCollapsed ? '' : `
          <div class="promo-body">
            <div class="promo-tabs" role="tablist" aria-label="Contoh kasus ResiliGov">
              ${PROMO_CASES.map((item, idx) => `<button type="button" role="tab" aria-selected="${idx === state.promoIndex}" class="promo-tab ${idx === state.promoIndex ? 'active' : ''}" data-promo-idx="${idx}">${esc(item.tab)}</button>`).join('')}
            </div>
            <div class="promo-stage">
              <div class="promo-flow-wrap">
                <svg viewBox="0 0 420 86" class="promo-scene-svg" role="img" aria-label="Animasi alur sinyal bantuan ResiliGov">
                  <line x1="60" y1="42" x2="360" y2="42" stroke="rgba(255,255,255,0.16)" stroke-width="4" stroke-linecap="round"></line>
                  <line x1="60" y1="42" x2="360" y2="42" stroke="#f09e86" stroke-width="3" stroke-linecap="round" class="promo-route-dash"></line>
                  <circle cx="60" cy="42" r="10" fill="none" stroke="#e5534b" stroke-width="2.5" class="promo-radar-ring"></circle>
                  <circle cx="60" cy="42" r="10" fill="none" stroke="#f09e86" stroke-width="2" class="promo-radar-ring r2"></circle>
                  <circle cx="60" cy="42" r="8" fill="#e5534b" stroke="#fff" stroke-width="2"></circle>
                  <circle cx="160" cy="42" r="7" fill="#c97556" stroke="#fff" stroke-width="2"></circle>
                  <circle cx="260" cy="42" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"></circle>
                  <circle cx="360" cy="42" r="8" fill="#10b981" stroke="#fff" stroke-width="2"></circle>
                  <g class="promo-orb">
                    <circle cx="60" cy="42" r="11" fill="rgba(240,158,134,0.35)"></circle>
                    <circle cx="60" cy="42" r="5" fill="#fff"></circle>
                  </g>
                  <text x="60" y="72" text-anchor="middle" fill="#faf2ec" font-size="10" font-weight="700">Warga</text>
                  <text x="160" y="72" text-anchor="middle" fill="#faf2ec" font-size="10" font-weight="700">Kelurahan</text>
                  <text x="260" y="72" text-anchor="middle" fill="#faf2ec" font-size="10" font-weight="700">BPBD</text>
                  <text x="360" y="72" text-anchor="middle" fill="#a7f3d0" font-size="10" font-weight="700">Selesai</text>
                </svg>
                <div class="promo-progress-track"><span class="promo-progress-fill" id="promo-progress-fill" style="width:${pct}%"></span></div>
                <div class="promo-flow">${nodes}</div>
                <small style="color:var(--text-muted);font-size:11px;text-align:center">Berganti otomatis tiap langkah — arahkan kursor untuk menjeda.</small>
              </div>
              <div class="promo-demo-box" id="promo-demo-box">
                <div>
                  <span class="badge" id="promo-case-badge" style="background:rgba(201,117,86,0.28);color:#fbd3c5;border-color:rgba(201,117,86,0.5);margin-bottom:6px">${esc(c.badge)}</span>
                  <strong id="promo-case-title">${esc(c.title)}</strong>
                  <p id="promo-case-desc">${esc(c.desc)}</p>
                </div>
                <button type="button" class="btn btn-primary btn-sm" id="btn-try-promo" style="width:100%">Coba Ajukan Contoh Ini →</button>
              </div>
            </div>
          </div>`}
      </section>`;
  }

  function updatePromoStepDom(caseChanged = false) {
    const card = document.getElementById('resili-promo-card');
    if (!card || state.promoCollapsed) return;
    const fill = document.getElementById('promo-progress-fill');
    if (fill) fill.style.width = `${Math.round(((state.promoStep + 1) / PROMO_FLOW_LABELS.length) * 100)}%`;
    card.querySelectorAll('[data-promo-node]').forEach((el) => {
      const i = Number(el.getAttribute('data-promo-node'));
      el.classList.toggle('done', i < state.promoStep);
      el.classList.toggle('now', i === state.promoStep);
      const circle = el.querySelector('span');
      if (circle) circle.textContent = i < state.promoStep ? '✓' : String(i + 1);
    });
    if (caseChanged) {
      const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
      card.querySelectorAll('[data-promo-idx]').forEach((b) => {
        const active = Number(b.getAttribute('data-promo-idx')) === state.promoIndex;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      const bEl = document.getElementById('promo-case-badge');
      const tEl = document.getElementById('promo-case-title');
      const dEl = document.getElementById('promo-case-desc');
      const box = document.getElementById('promo-demo-box');
      if (bEl) bEl.textContent = c.badge;
      if (tEl) tEl.textContent = c.title;
      if (dEl) dEl.textContent = c.desc;
      if (box) { box.classList.remove('promo-swap'); void box.offsetWidth; box.classList.add('promo-swap'); }
    }
  }

  let promoTimer = null;
  function ensurePromoLoop() {
    if (promoTimer) return;
    const prefersReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce) return;
    promoTimer = setInterval(() => {
      if (state.view !== 'dashboard' || state.promoCollapsed || state.promoPaused) return;
      if (state.promoStep >= PROMO_FLOW_LABELS.length - 1) {
        state.promoStep = 0;
        state.promoIndex = (state.promoIndex + 1) % PROMO_CASES.length;
        updatePromoStepDom(true);
      } else {
        state.promoStep += 1;
        updatePromoStepDom(false);
      }
    }, 1350);
  }

  function renderDashboard() {
    const total = state.requests.length;
    const active = state.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK');
    const overdue = state.requests.filter((r) => r.sla?.overdue).length;
    const sla = total ? Math.round(((total - overdue) / total) * 100) : 100;
    const lowStock = state.resources.filter((r) => r.capacity > 0 && r.stock / r.capacity <= 0.3).length;
    return `
      <div class="kpi-4">
        <div class="kpi-box"><strong>${total}</strong><span>Total Tiket</span></div>
        <div class="kpi-box"><strong style="color:var(--terra-500)">${active.length}</strong><span>Aktif Diproses</span></div>
        <div class="kpi-box"><strong style="color:var(--success)">${sla}%</strong><span>Kepatuhan SLA</span></div>
        <div class="kpi-box"><strong style="color:var(--danger)">${overdue}</strong><span>Lewat SLA</span></div>
      </div>
      <div class="split-2col">
        <div style="display:grid;gap:14px">
          <div class="card map-card">
            <div class="map-head">
              <h2 class="card-title" style="margin:0">Peta Respons Ringkas</h2>
              <button type="button" class="btn btn-secondary btn-sm" data-go="map">Buka Peta Penuh</button>
            </div>
            ${renderMapSvg()}
          </div>
          ${renderPromoPanel()}
        </div>
        <div class="card">
          <h2 class="card-title">Prioritas Teratas</h2>
          <div class="peach-callout" style="margin-bottom:10px">${lowStock} stok logistik menipis (&le;30%) · ${state.requests.filter((r) => isActionRequired(r, state.role)).length} menunggu aksi Anda.</div>
          <div class="ticket-list">${active.slice(0, 3).map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada tiket aktif.</div>'}</div>
        </div>
      </div>`;
  }

  function renderMap() {
    const list = state.selectedDistrict === 'ALL' ? state.requests : state.requests.filter((r) => r.district === state.selectedDistrict);
    return `
      <div class="split-2col">
        <div class="card map-card">
          <div class="map-head">
            <h2 class="card-title" style="margin:0">Peta Respons Interaktif (6 Kelurahan)</h2>
            ${state.selectedDistrict !== 'ALL' ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-map-reset">Semua Wilayah</button>' : '<span class="badge badge-brand">Klik Pin Wilayah</span>'}
          </div>
          ${renderMapSvg()}
          <div class="map-legend">
            <span><i class="dot" style="background:#e5534b"></i>Kritis</span>
            <span><i class="dot" style="background:#f59e0b"></i>Tinggi</span>
            <span><i class="dot" style="background:#38bdf8"></i>Sedang</span>
            <span><i class="dot" style="background:#7b6a75"></i>Aman</span>
          </div>
        </div>
        <aside class="card">
          <h2 class="card-title">${state.selectedDistrict === 'ALL' ? 'Semua Tiket' : esc(state.selectedDistrict)} (${list.length})</h2>
          <div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada tiket di wilayah ini.</div>'}</div>
        </aside>
      </div>`;
  }

  function renderSubmit() {
    const s = state.submit;
    const prev = calcUrgency(s.category, s.affectedCount, s.vulnerableGroups, s.severity);
    return `
      <div class="split-2col">
        <form id="submit-form" class="card">
          <h2 class="card-title">Formulir Permohonan Darurat</h2>
          <div class="form-group">
            <label class="form-label">Kategori Layanan</label>
            <div class="cat-picker">${CATEGORIES.map((c) => `<button type="button" class="seg-btn ${s.category === c.id ? 'active' : ''}" data-set-cat="${c.id}">${esc(c.short)}</button>`).join('')}</div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-disaster">Jenis Bencana</label><select id="f-disaster" class="select">${DISASTERS.map((d) => `<option value="${esc(d)}" ${s.disasterType === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label" for="f-district">Kelurahan</label><select id="f-district" class="select">${DISTRICTS.map((d) => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('')}</select></div>
          </div>
          <div class="form-group"><label class="form-label">Tingkat Keparahan</label><div class="sev-row">${SEVERITIES.map((sv) => `<button type="button" class="seg-btn ${s.severity === sv.id ? 'active' : ''}" data-set-sev="${sv.id}">${esc(sv.label)}</button>`).join('')}</div></div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-count">Jiwa Terdampak: <strong id="f-count-val">${s.affectedCount}</strong></label><input id="f-count" type="range" min="1" max="100" value="${s.affectedCount}" style="width:100%;accent-color:var(--terra-500)"></div>
            <div class="form-group"><label class="form-label">Kelompok Rentan</label><div class="vuln-grid">${VULNERABLE.map((v) => `<label class="vuln-chip"><input type="checkbox" data-vuln="${v.id}" ${s.vulnerableGroups.includes(v.id) ? 'checked' : ''}>${esc(v.label)}</label>`).join('')}</div></div>
          </div>
          <div class="form-group"><label class="form-label" for="f-title">Judul Permohonan</label><input id="f-title" class="input" required minlength="8" placeholder="Contoh: Butuh evakuasi lansia RT 04"></div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-name">Nama Pelapor</label><input id="f-name" class="input" required minlength="3" value="${esc(state.user?.name || '')}"></div>
            <div class="form-group"><label class="form-label" for="f-phone">No. HP / WhatsApp</label><input id="f-phone" class="input" required minlength="9" placeholder="0812xxxxxxxx"></div>
          </div>
          <div class="form-group"><label class="form-label" for="f-address">Alamat Lengkap</label><input id="f-address" class="input" required minlength="6" placeholder="Jl. Melati No. 12 RT 04"></div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-resource">Logistik (opsional)</label><select id="f-resource" class="select"><option value="">Hanya layanan</option>${state.resources.map((r) => `<option value="${esc(r.id)}">${esc(r.name)} (${r.stock})</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label" for="f-qty">Jumlah</label><input id="f-qty" type="number" min="1" max="500" value="5" class="input"></div>
          </div>
          <div class="form-group"><label class="form-label" for="f-desc">Kronologi &amp; Detail</label><textarea id="f-desc" class="textarea" required minlength="15"></textarea></div>
          <button type="submit" id="btn-submit-request" class="btn btn-primary btn-lg">Kirim Permohonan</button>
        </form>
        <aside class="card" aria-live="polite">
          <h2 class="card-title">Skoring Urgensi Otomatis</h2>
          <div style="display:flex;align-items:center;gap:14px" id="urgency-preview-box">${svgGauge(prev.score, prev.barColor, prev.label)}<div><span class="badge ${prev.badge}">${esc(prev.label)}</span><p style="margin:6px 0 0;font-size:13px">Target SLA: <strong>${prev.slaHours} jam</strong></p></div></div>
          <ul class="reason-list" id="urgency-reasons">${prev.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </aside>
      </div>`;
  }

  function renderQueue() {
    const tabs = [
      { id: 'mine', label: `Perlu Tindakan (${state.requests.filter((r) => isActionRequired(r, state.role)).length})` },
      { id: 'ALL', label: `Semua (${state.requests.length})` },
      { id: 'DIAJUKAN', label: 'L1 / Diajukan' },
      { id: 'PERSETUJUAN_L2', label: 'L2 / BPBD' },
      { id: 'PERLU_REVISI', label: 'Perlu Revisi' },
      { id: 'DITOLAK', label: 'Ditolak' },
    ];
    const list = state.requests.filter((r) => state.queueTab === 'mine' ? isActionRequired(r, state.role) : state.queueTab === 'ALL' ? true : r.status === state.queueTab);
    return `
      <div class="tab-row">${tabs.map((t) => `<button type="button" class="tab-btn ${state.queueTab === t.id ? 'active' : ''}" data-qtab="${t.id}">${esc(t.label)}</button>`).join('')}</div>
      <div class="split-2col">
        <div class="card"><h2 class="card-title">Daftar Persetujuan (${list.length})</h2><div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada tiket pada filter ini.</div>'}</div></div>
        <aside class="card"><h2 class="card-title">Ganti Peran Cepat</h2><div style="display:grid;gap:7px">${ROLES.map((r) => `<button type="button" class="btn ${state.role === r.id ? 'btn-primary' : 'btn-secondary'} btn-sm" style="justify-content:space-between" data-pick-role="${r.id}"><span>${esc(r.short)}</span><span>${state.requests.filter((t) => isActionRequired(t, r.id)).length}</span></button>`).join('')}</div></aside>
      </div>`;
  }

  function renderExecution() {
    const list = state.requests.filter((r) => ['DITUGASKAN', 'MENUNGGU_KONFIRMASI', 'SELESAI'].includes(r.status));
    const isBpbd = state.role === 'bpbd' || state.role === 'admin';
    return `
      <div class="split-2col">
        <div class="card">
          <h2 class="card-title">Tindak Lanjut &amp; Bukti Pelaksanaan (${list.length})</h2>
          <div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Belum ada tiket tahap ini.</div>'}</div>
        </div>
        <aside class="card">
          <h2 class="card-title">Stok Logistik Posko</h2>
          <div class="inv-list">${state.resources.map((r) => {
            const pct = Math.min(100, Math.round((r.stock / Math.max(1, r.capacity)) * 100));
            const low = pct <= 30;
            return `<div class="inv-item"><div class="inv-head"><strong>${esc(r.name)}</strong><span class="badge ${low ? 'badge-danger' : 'badge-success'}">${low ? 'Menipis' : 'Aman'}</span></div><small>${esc(r.stock)} / ${esc(r.capacity)} ${esc(r.unit)} (${pct}%)</small><div class="inv-bar ${low ? 'low' : ''}"><span style="width:${pct}%"></span></div>${isBpbd ? `<form class="inv-restock" data-restock-form="${esc(r.id)}"><input type="number" name="addStock" min="1" max="1000" value="10" class="input" style="max-width:90px"><button type="submit" class="btn btn-primary btn-sm">+ Stok</button></form>` : ''}</div>`;
          }).join('')}</div>
        </aside>
      </div>`;
  }

  function renderTracking() {
    const total = state.requests.length;
    const active = state.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK');
    const done = state.requests.filter((r) => r.status === 'SELESAI').length;
    const rejected = state.requests.filter((r) => r.status === 'DITOLAK').length;
    const q = state.trackQuery.trim().toLowerCase();
    const filtered = state.requests.filter((r) => {
      if (state.trackStatus !== 'ALL' && r.status !== state.trackStatus) return false;
      if (state.trackUrgency !== 'ALL' && r.urgency?.level !== state.trackUrgency) return false;
      return !q || `${r.id} ${r.title} ${r.district}`.toLowerCase().includes(q);
    });
    return `
      <div class="card">
        <h2 class="card-title">Ringkasan Visual &amp; Alur (Elemen Muse)</h2>
        ${svgDonut([{ label: 'Diproses', value: active.length, color: '#c97556' }, { label: 'Selesai', value: done, color: '#047857' }, { label: 'Ditolak', value: rejected, color: '#b91c1c' }], 'tiket')}
        <div class="cat-grid" style="margin-top:14px">${CATEGORIES.map((c) => `<button type="button" class="cat-card" data-pick-cat="${c.id}"><strong>${esc(c.short)}</strong><small style="color:var(--text-muted)">${esc(c.label)}</small></button>`).join('')}</div>
        <div class="flow-strip" style="margin-top:14px">${['Ajukan', 'L1', 'L2 BPBD', 'Lapangan', 'Bukti', 'Selesai'].map((s, i) => `<div class="flow-step"><span class="flow-num">${i + 1}</span><span>${s}</span></div>`).join('')}</div>
        <div class="sdg-row"><span class="sdg-chip"><strong>SDG 16</strong> Transparan</span><span class="sdg-chip"><strong>SDG 11</strong> Kota Tangguh</span><span class="sdg-chip"><strong>SDG 13</strong> Iklim</span><span class="sdg-chip"><strong>SDG 3</strong> Sehat</span></div>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <h2 class="card-title" style="margin:0">Daftar Permohonan (${filtered.length})</h2>
          <a class="btn btn-secondary btn-sm" href="/api/export/requests.csv?role=${encodeURIComponent(state.role)}" download style="text-decoration:none">⬇ Export CSV</a>
        </div>
        <div class="filter-bar" style="margin-bottom:12px">
          <input id="tr-q" class="input" type="search" placeholder="Cari kode RGV-2026-..., judul..." value="${esc(state.trackQuery)}">
          <select id="tr-status" class="select"><option value="ALL">Semua Status</option>${Object.entries(STATUS_META).map(([k, m]) => `<option value="${k}" ${state.trackStatus === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
          <select id="tr-urgency" class="select"><option value="ALL">Semua Urgensi</option><option value="KRITIS" ${state.trackUrgency === 'KRITIS' ? 'selected' : ''}>Kritis</option><option value="TINGGI" ${state.trackUrgency === 'TINGGI' ? 'selected' : ''}>Tinggi</option><option value="SEDANG" ${state.trackUrgency === 'SEDANG' ? 'selected' : ''}>Sedang</option></select>
        </div>
        <div class="ticket-list">${filtered.map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada tiket cocok.</div>'}</div>
      </div>`;
  }

  function renderAudit() {
    const q = state.auditQuery.trim().toLowerCase();
    const rows = [];
    state.requests.forEach((req) => (req.auditTrail || []).forEach((log) => {
      if (state.auditStatus !== 'ALL' && log.toStatus !== state.auditStatus) return;
      if (q && !`${req.id} ${log.action} ${log.actorName} ${log.note}`.toLowerCase().includes(q)) return;
      rows.push({ ticketId: req.id, log });
    }));
    rows.sort((a, b) => new Date(b.log.timestamp || 0) - new Date(a.log.timestamp || 0));
    const priv = state.role === 'pimpinan' || state.role === 'warga';
    return `
      ${priv ? '<div class="peach-callout"><strong>Privasi Terjaga:</strong> Nama aktor perorangan disamarkan otomatis pada tampilan publik/pimpinan.</div>' : ''}
      <div class="card">
        <div class="filter-bar" style="margin-bottom:12px">
          <input id="au-q" class="input" type="search" placeholder="Cari kode, aksi, catatan..." value="${esc(state.auditQuery)}">
          <select id="au-status" class="select"><option value="ALL">Semua Status</option>${Object.entries(STATUS_META).map(([k, m]) => `<option value="${k}" ${state.auditStatus === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-secondary btn-sm" id="au-clear">Reset Filter</button>
            <a class="btn btn-primary btn-sm" href="/api/export/audit.csv?role=${encodeURIComponent(state.role)}" download style="text-decoration:none">⬇ Export CSV</a>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Waktu</th><th>Kode</th><th>Aksi</th><th>Aktor</th><th>Status</th><th>Catatan</th></tr></thead>
            <tbody>${rows.map((r) => `<tr data-open-ticket="${esc(r.ticketId)}"><td>${esc(fmtDate(r.log.timestamp))}</td><td><strong style="font-family:var(--font-mono);color:var(--terra-500)">${esc(r.ticketId)}</strong></td><td>${esc(r.log.action)}</td><td>${esc(priv ? maskName(r.log.actorName) : r.log.actorName)}<br><small style="color:var(--text-muted)">${esc(r.log.actorRole)}</small></td><td><span class="badge ${esc((STATUS_META[r.log.toStatus] || {}).badge || 'badge-neutral')}">${esc((STATUS_META[r.log.toStatus] || {}).label || r.log.toStatus)}</span></td><td>${esc(r.log.note)}</td></tr>`).join('') || '<tr><td colspan="6" style="text-align:center;padding:20px">Belum ada data.</td></tr>'}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderSettings() {
    const canAdmin = state.role === 'admin' || state.role === 'pimpinan';
    const tabs = `
      <div class="tab-row">
        <button type="button" class="tab-btn ${state.settingsTab === 'general' ? 'active' : ''}" data-stab="general">Pengaturan Umum</button>
        <button type="button" class="tab-btn ${state.settingsTab === 'admin' ? 'active' : ''}" data-stab="admin">Admin Panel</button>
      </div>`;

    if (state.settingsTab === 'admin') {
      if (!canAdmin) {
        return `${tabs}<div class="card"><h2 class="card-title">Akses Terbatas</h2><p style="font-size:13.5px;color:var(--text-secondary)">Admin Panel hanya dapat diakses oleh peran <strong>Admin</strong> atau <strong>Pimpinan</strong>.</p><button type="button" class="btn btn-primary btn-sm" id="btn-switch-admin">Masuk sebagai Admin Demo</button></div>`;
      }
      const ov = state.adminOverview;
      return `
        ${tabs}
        ${state.adminError ? `<div class="peach-callout">${esc(state.adminError)}</div>` : ''}
        <div class="kpi-4">
          <div class="kpi-box"><strong>${ov ? ov.usersTotal : '-'}</strong><span>Total Pengguna</span></div>
          <div class="kpi-box"><strong style="color:var(--terra-500)">${ov ? ov.ticketsActive : '-'}</strong><span>Tiket Aktif</span></div>
          <div class="kpi-box"><strong style="color:var(--danger)">${ov ? ov.ticketsOverdue : '-'}</strong><span>Lewat SLA</span></div>
          <div class="kpi-box"><strong style="color:var(--success)">${ov ? esc(ov.chatbotMode) : '-'}</strong><span>Mode Chatbot (${ov ? esc(ov.dbDriver) : '-'})</span></div>
        </div>
        <div class="split-2col">
          <div class="card">
            <h2 class="card-title">Manajemen Pengguna (${state.adminUsers.length})</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Nama</th><th>Username / Email</th><th>Peran</th><th>Aksi</th></tr></thead>
                <tbody>${state.adminUsers.map((u) => `
                  <tr>
                    <td><strong>${esc(u.name)}</strong>${u.provider ? `<br><span class="badge badge-brand">${esc(u.provider)}</span>` : ''}</td>
                    <td><code>@${esc(u.username || '-')}</code><br><small style="color:var(--text-muted)">${esc(u.email)}</small></td>
                    <td><select class="select" data-user-role="${u.id}" style="min-width:135px">${ROLES.map((r) => `<option value="${r.id}" ${u.role === r.id ? 'selected' : ''}>${esc(r.short)}</option>`).join('')}</select></td>
                    <td><button type="button" class="btn btn-danger btn-sm" data-del-user="${u.id}">Hapus</button></td>
                  </tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
          <aside class="card">
            <h2 class="card-title">Tambah Pengguna Baru</h2>
            <form id="admin-add-user">
              <div class="form-group"><label class="form-label" for="adm-name">Nama</label><input id="adm-name" class="input" required minlength="3"></div>
              <div class="form-group"><label class="form-label" for="adm-user">Username</label><input id="adm-user" class="input" required minlength="3"></div>
              <div class="form-group"><label class="form-label" for="adm-email">Email</label><input id="adm-email" type="email" class="input" required></div>
              <div class="form-group"><label class="form-label" for="adm-role">Peran</label><select id="adm-role" class="select">${ROLES.map((r) => `<option value="${r.id}">${esc(r.short)}</option>`).join('')}</select></div>
              <div class="form-group"><label class="form-label" for="adm-pw">Kata Sandi</label><input id="adm-pw" type="password" class="input" required minlength="6"></div>
              <button type="submit" class="btn btn-primary" style="width:100%">+ Tambah Pengguna</button>
            </form>
          </aside>
        </div>`;
    }

    return `
      ${tabs}
      <div class="split-2col">
        <div class="card">
          <h2 class="card-title">Akun Aktif</h2>
          <p style="margin:0 0 10px;font-size:13.5px"><strong>${esc(state.user?.name || roleObj(state.role).label)}</strong><br><small style="color:var(--text-muted)">${esc(state.user?.email || 'Mode demo tanpa login')} · Peran: ${esc(roleObj(state.role).label)}</small></p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" data-go="auth">Ganti Akun / Login</button>
            <button type="button" class="btn btn-secondary btn-sm" data-go="register">Daftar Akun Baru</button>
          </div>
        </div>
        <div class="card">
          <h2 class="card-title">Tampilan &amp; Demo</h2>
          <div style="display:grid;gap:9px">
            <button type="button" class="btn btn-primary btn-sm" id="set-guide-btn">Putar Ulang Panduan Pemula</button>
            <button type="button" class="btn btn-secondary btn-sm" id="set-theme-btn">Ganti ke Mode ${state.theme === 'dark' ? 'Terang' : 'Gelap'}</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">Reset Data Demo Awal</button>
          </div>
        </div>
      </div>`;
  }

  function renderView() {
    if (state.view === 'landing') document.getElementById('fullbleed-region').innerHTML = renderLanding();
    else if (state.view === 'auth') document.getElementById('fullbleed-region').innerHTML = renderAuth();
    else if (state.view === 'register') document.getElementById('fullbleed-region').innerHTML = renderRegister();
    else {
      const box = document.getElementById('workspace-content');
      if (state.view === 'dashboard') box.innerHTML = renderDashboard();
      else if (state.view === 'submit') box.innerHTML = renderSubmit();
      else if (state.view === 'queue') box.innerHTML = renderQueue();
      else if (state.view === 'map') box.innerHTML = renderMap();
      else if (state.view === 'execution') box.innerHTML = renderExecution();
      else if (state.view === 'tracking') box.innerHTML = renderTracking();
      else if (state.view === 'audit') box.innerHTML = renderAudit();
      else if (state.view === 'settings') box.innerHTML = renderSettings();
    }
    bindViewEvents();
  }

  function openTicket(id) {
    state.selectedTicketId = id; state.pendingEvidenceUrl = '';
    const item = state.requests.find((r) => r.id === id);
    if (!item) return;
    document.getElementById('drawer-code').textContent = item.id;
    document.getElementById('drawer-title').textContent = item.title;
    const meta = STATUS_META[item.status] || { label: item.status, badge: 'badge-neutral' };
    const mask = state.role === 'pimpinan' || state.role === 'warga';
    const rName = item.privacyMasked || !mask ? item.reporterName : maskName(item.reporterName);
    const rPhone = item.privacyMasked || !mask ? item.reporterPhone : maskPhone(item.reporterPhone);
    let actionHtml = '<p style="margin:0;font-size:13px;color:var(--text-muted)">Tidak ada aksi transisi untuk peran ini pada status saat ini.</p>';
    if (state.role === 'kelurahan' && item.status === 'DIAJUKAN') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan / alasan revisi atau tolak"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-trans="VERIFY_L1">Verifikasi ke BPBD</button><button type="button" class="btn btn-warning btn-sm" data-trans="REQUEST_REVISION">Minta Revisi</button><button type="button" class="btn btn-danger btn-sm" data-trans="REJECT">Tolak</button></div>`;
    } else if (state.role === 'bpbd' && item.status === 'PERSETUJUAN_L2') {
      actionHtml = `<select id="act-team" class="select" style="margin-bottom:8px">${TEAMS.map((t) => `<option>${esc(t)}</option>`).join('')}</select><textarea id="act-note" class="textarea" placeholder="Catatan persetujuan / alasan"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-trans="APPROVE_L2">Setujui &amp; Tugaskan</button><button type="button" class="btn btn-warning btn-sm" data-trans="REQUEST_REVISION">Minta Revisi</button><button type="button" class="btn btn-danger btn-sm" data-trans="REJECT">Tolak</button></div>`;
    } else if (state.role === 'warga' && item.status === 'PERLU_REVISI') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan perbaikan data"></textarea><button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-trans="RESUBMIT">Kirim Ulang</button>`;
    } else if (state.role === 'petugas' && item.status === 'DITUGASKAN') {
      actionHtml = `<input id="act-file" type="file" accept="image/*" class="input" style="margin-bottom:8px"><div style="display:flex;gap:6px;margin-bottom:8px"><button type="button" class="chip-btn" data-sample-img="/images/evidence-aid.jpg">Foto Bantuan</button><button type="button" class="chip-btn" data-sample-img="/images/evidence-road.jpg">Foto Jalan</button></div><div id="act-img-preview"></div><textarea id="act-note" class="textarea" placeholder="Keterangan bukti pelaksanaan"></textarea><button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-trans="SUBMIT_EVIDENCE">Unggah Bukti</button>`;
    } else if (state.role === 'warga' && item.status === 'MENUNGGU_KONFIRMASI') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan konfirmasi / alasan buka ulang"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn btn-success btn-sm" data-trans="CONFIRM_DONE">Selesai — Tutup Tiket</button><button type="button" class="btn btn-warning btn-sm" data-trans="REOPEN">Buka Ulang</button></div>`;
    }
    document.getElementById('drawer-body').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px"><span class="badge ${esc(meta.badge)}">${esc(meta.label)}</span><span class="badge ${esc(item.urgency?.badge || 'badge-info')}">${esc(item.urgency?.label)} (${esc(item.urgency?.score)}/100)</span></div>
      <div class="drawer-box"><div class="meta-grid"><div><strong>Pelapor</strong>${esc(rName)}</div><div><strong>Kontak</strong>${esc(rPhone)}</div><div><strong>Wilayah</strong>${esc(item.district)}</div><div><strong>Bencana</strong>${esc(item.disasterType)}</div></div><p style="margin:10px 0 0;font-size:13px">${esc(item.description)}</p></div>
      ${item.evidence?.imageUrl ? `<div class="drawer-box"><h3>Bukti</h3><img src="${esc(item.evidence.imageUrl)}" class="evidence-img" alt="Bukti"><p style="margin:6px 0 0;font-size:13px">${esc(item.evidence.caption)}</p></div>` : ''}
      <div class="drawer-box"><h3>Tindakan (${esc(roleObj(state.role).short)})</h3>${actionHtml}</div>
      <div class="drawer-box"><h3>Jejak Audit</h3><ul class="timeline">${(item.auditTrail || []).map((a) => `<li><strong>${esc(a.action)}</strong> — ${esc(a.actorName)}<small>${esc(a.actorRole)} · ${esc(fmtDate(a.timestamp))}</small><div>${esc(a.note)}</div></li>`).join('')}</ul></div>`;
    document.getElementById('ticket-drawer').hidden = false;
    document.querySelectorAll('[data-sample-img]').forEach((b) => b.addEventListener('click', () => {
      state.pendingEvidenceUrl = b.getAttribute('data-sample-img');
      document.getElementById('act-img-preview').innerHTML = `<img src="${esc(state.pendingEvidenceUrl)}" class="evidence-img" style="margin-bottom:8px" alt="Pratinjau">`;
    }));
    const fi = document.getElementById('act-file');
    if (fi) fi.addEventListener('change', (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { state.pendingEvidenceUrl = String(rd.result || ''); document.getElementById('act-img-preview').innerHTML = `<img src="${esc(state.pendingEvidenceUrl)}" class="evidence-img" style="margin-bottom:8px" alt="Pratinjau">`; };
      rd.readAsDataURL(f);
    });
    document.querySelectorAll('[data-trans]').forEach((b) => b.addEventListener('click', async () => {
      const action = b.getAttribute('data-trans');
      const note = document.getElementById('act-note')?.value || '';
      const payload = { action, roleId: state.role, note };
      if (action === 'APPROVE_L2') payload.assignedTeam = document.getElementById('act-team')?.value || TEAMS[0];
      if (action === 'SUBMIT_EVIDENCE') payload.evidence = { imageUrl: state.pendingEvidenceUrl, caption: note };
      try {
        await api(`/api/requests/${encodeURIComponent(id)}/transition`, { method: 'POST', body: JSON.stringify(payload) });
        toast('Transisi berhasil.', 'success');
        await loadAll(); openTicket(id);
      } catch (err) { toast(err.message, 'error'); }
    }));
  }

  function applySessionUser(user) {
    state.user = user;
    state.role = user.role || 'warga';
    savePref('resiligov_user', JSON.stringify(user));
  }

  function bindViewEvents() {
    document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.getAttribute('data-go'))));
    document.querySelectorAll('[data-open-ticket]').forEach((b) => b.addEventListener('click', () => {
      openTicket(b.getAttribute('data-open-ticket'));
      if (state.tourActive && state.onboardingStep === 3) setTimeout(() => showTourStep(4), 350);
    }));
    document.querySelectorAll('[data-pick-role]').forEach((b) => b.addEventListener('click', () => { state.role = b.getAttribute('data-pick-role'); toast(`Peran: ${roleObj(state.role).short}`); loadAll(); }));
    document.querySelectorAll('[data-pick-cat]').forEach((b) => b.addEventListener('click', () => { state.submit.category = b.getAttribute('data-pick-cat'); navigate('submit'); }));
    document.querySelectorAll('[data-qtab]').forEach((b) => b.addEventListener('click', () => { state.queueTab = b.getAttribute('data-qtab'); renderView(); }));
    document.querySelectorAll('[data-stab]').forEach((b) => b.addEventListener('click', async () => {
      state.settingsTab = b.getAttribute('data-stab');
      if (state.settingsTab === 'admin') await loadAdminData();
      syncChrome(); renderView();
    }));
    document.querySelectorAll('[data-toggle-pw]').forEach((b) => b.addEventListener('click', () => {
      const inp = document.getElementById(b.getAttribute('data-toggle-pw'));
      inp.type = inp.type === 'password' ? 'text' : 'password';
      b.textContent = inp.type === 'password' ? 'Tampilkan' : 'Sembunyikan';
    }));
    document.querySelectorAll('[data-fill-demo]').forEach((b) => b.addEventListener('click', () => {
      document.getElementById('login-id').value = b.getAttribute('data-fill-demo');
      document.getElementById('login-pw').value = 'resiligov2026';
      toast('Akun demo terisi — klik Masuk.', 'info');
    }));
    document.querySelectorAll('[data-social]').forEach((b) => b.addEventListener('click', async () => {
      const provider = b.getAttribute('data-social');
      try {
        const res = await api('/api/auth/social', { method: 'POST', body: JSON.stringify({ provider }) });
        applySessionUser(res.user);
        toast(`Masuk cepat via ${provider === 'google' ? 'Google' : 'Facebook'} berhasil!`, 'success');
        state.view = 'dashboard';
        await loadAll();
        maybeOpenOnboarding();
      } catch (err) { toast(err.message, 'error'); }
    }));
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ identifier: document.getElementById('login-id').value, password: document.getElementById('login-pw').value }) });
        applySessionUser(res.user);
        toast(`Selamat datang, ${res.user.name}!`, 'success');
        state.view = res.user.role === 'admin' ? 'settings' : 'dashboard';
        if (res.user.role === 'admin') state.settingsTab = 'admin';
        await loadAll();
        maybeOpenOnboarding();
      } catch (err) { toast(err.message, 'error'); }
    });
    const forgot = document.getElementById('btn-forgot-pw');
    if (forgot) forgot.addEventListener('click', () => toast('Demo: gunakan sandi resiligov2026 atau tombol Isi Akun Demo.', 'info'));

    const regForm = document.getElementById('register-form');
    if (regForm) regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({
          name: document.getElementById('reg-name').value,
          username: document.getElementById('reg-user').value,
          email: document.getElementById('reg-email').value,
          role: document.getElementById('reg-role').value,
          password: document.getElementById('reg-pw').value,
          password_confirmation: document.getElementById('reg-pw2').value,
        }) });
        applySessionUser(res.user);
        toast(`Akun @${res.user.username} berhasil dibuat!`, 'success');
        state.view = res.user.role === 'admin' ? 'settings' : 'dashboard';
        if (res.user.role === 'admin') state.settingsTab = 'admin';
        await loadAll();
        maybeOpenOnboarding();
      } catch (err) { toast(err.message, 'error'); }
    });

    // Map
    document.querySelectorAll('[data-map-district]').forEach((pin) => {
      const fn = () => { state.selectedDistrict = pin.getAttribute('data-map-district'); renderView(); };
      pin.addEventListener('click', fn);
      pin.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    });
    const mapReset = document.getElementById('btn-map-reset');
    if (mapReset) mapReset.addEventListener('click', () => { state.selectedDistrict = 'ALL'; renderView(); });

    // Dashboard Profile & Simulation Panel
    const promoCard = document.getElementById('resili-promo-card');
    if (promoCard) {
      promoCard.addEventListener('mouseenter', () => { state.promoPaused = true; });
      promoCard.addEventListener('mouseleave', () => { state.promoPaused = false; });
    }
    const promoToggle = document.getElementById('btn-promo-toggle');
    if (promoToggle) promoToggle.addEventListener('click', () => {
      state.promoCollapsed = !state.promoCollapsed;
      savePref('resiligov_profile_collapsed', state.promoCollapsed ? '1' : '0');
      renderView();
    });
    document.querySelectorAll('[data-promo-idx]').forEach((b) => b.addEventListener('click', () => {
      state.promoIndex = Number(b.getAttribute('data-promo-idx')) || 0;
      state.promoStep = Math.max(0, (PROMO_CASES[state.promoIndex]?.highlightStep || 1) - 1);
      renderView();
    }));
    const tryPromo = document.getElementById('btn-try-promo');
    if (tryPromo) tryPromo.addEventListener('click', () => {
      const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
      state.submit.category = c.category;
      state.submit.disasterType = c.disasterType;
      state.submit.severity = c.severity;
      state.submit.affectedCount = c.affectedCount;
      state.submit.vulnerableGroups = [...c.vulnerableGroups];
      toast(`Contoh "${c.title}" siap diajukan — tinggal lengkapi alamat!`, 'info');
      navigate('submit');
    });

    // Submit form
    document.querySelectorAll('[data-set-cat]').forEach((b) => b.addEventListener('click', () => {
      state.submit.category = b.getAttribute('data-set-cat');
      renderView();
      if (state.tourActive && state.onboardingStep === 1) setTimeout(() => showTourStep(2), 180);
    }));
    document.querySelectorAll('[data-set-sev]').forEach((b) => b.addEventListener('click', () => { state.submit.severity = b.getAttribute('data-set-sev'); renderView(); }));
    const range = document.getElementById('f-count');
    if (range) range.addEventListener('input', () => { state.submit.affectedCount = Number(range.value) || 1; document.getElementById('f-count-val').textContent = String(state.submit.affectedCount); const p = calcUrgency(state.submit.category, state.submit.affectedCount, state.submit.vulnerableGroups, state.submit.severity); document.getElementById('urgency-preview-box').innerHTML = `${svgGauge(p.score, p.barColor, p.label)}<div><span class="badge ${p.badge}">${esc(p.label)}</span><p style="margin:6px 0 0;font-size:13px">Target SLA: <strong>${p.slaHours} jam</strong></p></div>`; document.getElementById('urgency-reasons').innerHTML = p.reasons.map((x) => `<li>${esc(x)}</li>`).join(''); });
    document.querySelectorAll('[data-vuln]').forEach((cb) => cb.addEventListener('change', () => {
      const id = cb.getAttribute('data-vuln');
      state.submit.vulnerableGroups = cb.checked ? [...new Set([...state.submit.vulnerableGroups, id])] : state.submit.vulnerableGroups.filter((x) => x !== id);
      renderView();
    }));
    const submitForm = document.getElementById('submit-form');
    if (submitForm) submitForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const created = await api('/api/requests', { method: 'POST', body: JSON.stringify({
          title: document.getElementById('f-title').value, category: state.submit.category,
          disasterType: document.getElementById('f-disaster').value, district: document.getElementById('f-district').value,
          severity: state.submit.severity, affectedCount: Number(document.getElementById('f-count').value) || 1,
          vulnerableGroups: state.submit.vulnerableGroups, reporterName: document.getElementById('f-name').value,
          reporterPhone: document.getElementById('f-phone').value, address: document.getElementById('f-address').value,
          resourceId: document.getElementById('f-resource').value || null, resourceQty: Number(document.getElementById('f-qty').value) || 0,
          description: document.getElementById('f-desc').value,
        }) });
        toast(`Tiket ${created.id} diajukan!`, 'success');
        const wasTourStep3 = state.tourActive && state.onboardingStep === 2;
        state.view = 'dashboard'; await loadAll(); openTicket(created.id);
        if (wasTourStep3) setTimeout(() => showTourStep(3), 260);
      } catch (err) { toast(err.message, 'error'); }
    });

    // Restock
    document.querySelectorAll('[data-restock-form]').forEach((form) => form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = form.getAttribute('data-restock-form');
      const addStock = Number(form.querySelector('[name="addStock"]').value) || 0;
      try { await api(`/api/resources/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ addStock, roleId: state.role }) }); toast(`Stok ${id} ditambah +${addStock}.`, 'success'); await loadAll(); } catch (err) { toast(err.message, 'error'); }
    }));

    // Track / Audit filters
    ['tr-q', 'tr-status', 'tr-urgency'].forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      el.addEventListener(id === 'tr-q' ? 'input' : 'change', () => {
        state.trackQuery = document.getElementById('tr-q')?.value || '';
        state.trackStatus = document.getElementById('tr-status')?.value || 'ALL';
        state.trackUrgency = document.getElementById('tr-urgency')?.value || 'ALL';
        renderView();
        if (id === 'tr-q') { const i = document.getElementById('tr-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
      });
    });
    ['au-q', 'au-status'].forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      el.addEventListener(id === 'au-q' ? 'input' : 'change', () => {
        state.auditQuery = document.getElementById('au-q')?.value || '';
        state.auditStatus = document.getElementById('au-status')?.value || 'ALL';
        renderView();
        if (id === 'au-q') { const i = document.getElementById('au-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
      });
    });
    const auClear = document.getElementById('au-clear');
    if (auClear) auClear.addEventListener('click', () => { state.auditQuery = ''; state.auditStatus = 'ALL'; renderView(); });

    // Settings & Admin Panel
    const setTheme = document.getElementById('set-theme-btn');
    if (setTheme) setTheme.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; savePref('resiligov_theme', state.theme); applyPrefs(); renderView(); });
    const setGuide = document.getElementById('set-guide-btn');
    if (setGuide) setGuide.addEventListener('click', () => openOnboarding(0));
    const resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) resetBtn.addEventListener('click', async () => {
      if (!window.confirm('Reset seluruh data ke data demo awal?')) return;
      try { await api('/api/reset', { method: 'POST', body: '{}' }); toast('Data demo direset.', 'success'); await loadAll(); } catch (err) { toast(err.message, 'error'); }
    });
    const swAdmin = document.getElementById('btn-switch-admin');
    if (swAdmin) swAdmin.addEventListener('click', async () => { state.role = 'admin'; state.settingsTab = 'admin'; await loadAll(); });
    document.querySelectorAll('[data-user-role]').forEach((sel) => sel.addEventListener('change', async () => {
      try { await api(`/api/admin/users/${sel.getAttribute('data-user-role')}`, { method: 'PATCH', body: JSON.stringify({ roleId: state.role, role: sel.value }) }); toast('Peran pengguna diperbarui.', 'success'); await loadAdminData(); renderView(); } catch (err) { toast(err.message, 'error'); }
    }));
    document.querySelectorAll('[data-del-user]').forEach((b) => b.addEventListener('click', async () => {
      if (!window.confirm('Hapus pengguna ini?')) return;
      try { await api(`/api/admin/users/${b.getAttribute('data-del-user')}?roleId=${encodeURIComponent(state.role)}`, { method: 'DELETE' }); toast('Pengguna dihapus.', 'success'); await loadAdminData(); renderView(); } catch (err) { toast(err.message, 'error'); }
    }));
    const addForm = document.getElementById('admin-add-user');
    if (addForm) addForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/users', { method: 'POST', body: JSON.stringify({
          roleId: state.role,
          name: document.getElementById('adm-name').value,
          username: document.getElementById('adm-user').value,
          email: document.getElementById('adm-email').value,
          role: document.getElementById('adm-role').value,
          password: document.getElementById('adm-pw').value,
        }) });
        toast('Pengguna baru ditambahkan.', 'success');
        await loadAdminData(); renderView();
      } catch (err) { toast(err.message, 'error'); }
    });
  }

  function renderChat() {
    const box = document.getElementById('chat-messages');
    box.innerHTML = state.chatMessages.map((m) => {
      const actions = (m.actions || []).map((a) => {
        const attr = a.openTicketId ? `data-chat-ticket="${esc(a.openTicketId)}"` : a.navigate ? `data-chat-nav="${esc(a.navigate)}"` : `data-chat-prompt="${esc(a.prompt || '')}"`;
        return `<button type="button" class="chip-btn" ${attr}>${esc(a.label)}</button>`;
      }).join('');
      return `<div class="chat-msg ${m.who}">${esc(m.text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}${actions ? `<div class="chat-actions-row">${actions}</div>` : ''}${m.source ? `<span class="chat-src">${esc(m.source)}</span>` : ''}</div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll('[data-chat-ticket]').forEach((b) => b.addEventListener('click', () => { navigate('dashboard'); openTicket(b.getAttribute('data-chat-ticket')); }));
    box.querySelectorAll('[data-chat-nav]').forEach((b) => b.addEventListener('click', () => {
      const t = b.getAttribute('data-chat-nav');
      navigate(t === 'track' ? 'tracking' : t === 'inventory' ? 'execution' : t);
    }));
    box.querySelectorAll('[data-chat-prompt]').forEach((b) => b.addEventListener('click', () => sendChat(b.getAttribute('data-chat-prompt'))));
  }
  async function sendChat(text) {
    const msg = String(text || '').trim(); if (!msg) return;
    state.chatMessages.push({ who: 'user', text: msg }); renderChat();
    try {
      const res = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: msg, activeRole: state.role }) });
      state.chatMessages.push({ who: 'bot', text: res.reply || 'Tidak ada balasan.', source: res.source || 'ResiliGov API', actions: res.actions || [] });
      if (res.source) document.getElementById('chat-source-label').textContent = res.source;
    } catch (err) { state.chatMessages.push({ who: 'bot', text: `Error: ${err.message}`, source: 'Error' }); }
    renderChat();
  }

  function init() {
    applyPrefs(); renderChat();
    document.querySelectorAll('.utility-strip [data-view], .figma-sidebar [data-view]').forEach((b) => b.addEventListener('click', () => {
      const target = b.getAttribute('data-view');
      if (target === 'settings') state.settingsTab = 'general';
      navigate(target);
      if (state.tourActive && state.onboardingStep === 0 && target === 'submit') {
        setTimeout(() => showTourStep(1), 220);
      }
    }));
    document.getElementById('btn-util-admin').addEventListener('click', () => { state.settingsTab = 'admin'; navigate('settings'); });
    document.getElementById('btn-theme-toggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; savePref('resiligov_theme', state.theme); applyPrefs(); });
    document.getElementById('device-select').addEventListener('change', (e) => { state.device = e.target.value; applyPrefs(); });
    document.getElementById('btn-exit-device').addEventListener('click', () => { state.device = 'desktop'; applyPrefs(); });
    document.getElementById('role-select').addEventListener('change', (e) => { state.role = e.target.value; toast(`Peran aktif: ${roleObj(state.role).short}`); loadAll(); });
    document.getElementById('btn-sidebar-logout').addEventListener('click', async () => {
      await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
      state.user = null;
      try { localStorage.removeItem('resiligov_user'); } catch { /* ignore */ }
      toast('Anda telah keluar.');
      navigate('auth');
    });
    document.getElementById('btn-open-sidebar').addEventListener('click', () => { document.getElementById('figma-sidebar').classList.add('open'); document.getElementById('sidebar-backdrop').hidden = false; });
    document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);
    document.getElementById('btn-close-drawer').addEventListener('click', () => { document.getElementById('ticket-drawer').hidden = true; });
    document.getElementById('ticket-drawer').addEventListener('click', (e) => { if (e.target.id === 'ticket-drawer') e.target.hidden = true; });
    document.getElementById('btn-open-chat').addEventListener('click', () => {
      const finishChatTour = state.tourActive && state.onboardingStep === 4;
      if (finishChatTour) closeOnboarding();
      document.getElementById('btn-open-chat').classList.remove('spotlight');
      document.getElementById('chat-panel').hidden = finishChatTour ? false : !document.getElementById('chat-panel').hidden;
      if (!document.getElementById('chat-panel').hidden) document.getElementById('chat-input')?.focus();
      if (finishChatTour) toast('Mantap! Chatbox siap dipakai — coba ketik pertanyaanmu.', 'success');
    });
    document.getElementById('btn-close-chat').addEventListener('click', () => { document.getElementById('chat-panel').hidden = true; });
    document.getElementById('btn-print-ticket').addEventListener('click', () => window.print());
    document.getElementById('btn-open-guide').addEventListener('click', () => {
      if (state.view === 'landing' || state.view === 'auth' || state.view === 'register') navigate('dashboard');
      openOnboarding(0);
    });
    document.getElementById('btn-tour-close').addEventListener('click', closeOnboarding);
    document.getElementById('btn-tour-skip').addEventListener('click', closeOnboarding);
    document.getElementById('btn-tour-prev').addEventListener('click', () => showTourStep(state.onboardingStep - 1));
    document.getElementById('btn-tour-next').addEventListener('click', () => {
      if (state.onboardingStep >= TOUR_STEPS.length - 1) {
        closeOnboarding();
        document.getElementById('chat-panel').hidden = false;
        document.getElementById('chat-input')?.focus();
        toast('Mantap! Chatbox siap dipakai — coba ketik pertanyaanmu.', 'success');
      } else {
        showTourStep(state.onboardingStep + 1);
      }
    });
    window.addEventListener('resize', positionTour);
    window.addEventListener('scroll', positionTour, { passive: true });
    document.getElementById('btn-notif-bell').addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('notif-panel');
      const open = panel.hidden;
      panel.hidden = !open;
      document.getElementById('btn-notif-bell').setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest?.('.notif-wrap')) {
        document.getElementById('notif-panel').hidden = true;
        document.getElementById('btn-notif-bell').setAttribute('aria-expanded', 'false');
      }
    });
    document.querySelectorAll('#chat-quick [data-chat-prompt]').forEach((b) => b.addEventListener('click', () => sendChat(b.getAttribute('data-chat-prompt'))));
    document.getElementById('chat-form').addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('chat-input'); sendChat(inp.value); inp.value = ''; });
    loadAll();
    ensurePromoLoop();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
