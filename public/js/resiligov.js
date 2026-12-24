(() => {
  'use strict';

  const ROLES = [
    { id: 'warga', short: 'Warga', label: 'Warga', demoName: 'Dina Pratiwi', demoEmail: 'dina@ulin.samarinda.go.id' },
    { id: 'petugas', short: 'Petugas', label: 'Petugas', demoName: 'Arif Wibowo', demoEmail: 'arif@ulin.samarinda.go.id' },
    { id: 'verifikator', short: 'Verifikator', label: 'Verifikator', demoName: 'Rina Mahendra', demoEmail: 'rina@ulin.samarinda.go.id' },
    { id: 'admin_instansi', short: 'Admin Instansi', label: 'Admin Instansi', demoName: 'Bapak Satria', demoEmail: 'satria@ulin.samarinda.go.id' },
    { id: 'koordinator', short: 'Koordinator', label: 'Koordinator', demoName: 'Ibu Ratna', demoEmail: 'ratna@ulin.samarinda.go.id' },
    { id: 'admin_ulin', short: 'Admin ULIN', label: 'Admin ULIN', demoName: 'Ibu Ratna', demoEmail: 'admin@ulin.samarinda.go.id' },
  ];

  const AGENCIES = [
    'BPBD Kota Samarinda',
    'Dinas Kesehatan Samarinda',
    'Dinas Perhubungan Samarinda',
    'Dinas PUPR Samarinda',
    'Damkar Kota Samarinda',
    'PDAM Tirta Kencana Samarinda',
  ];

  const CATEGORIES = [
    { id: 'EVAKUASI', short: 'Evakuasi', label: 'Evakuasi & Ruang Aman', base: 45 },
    { id: 'LOGISTIK', short: 'Logistik & Sehat', label: 'Logistik & Kesehatan Darurat', base: 34 },
    { id: 'PEMULIHAN', short: 'Fasilitas', label: 'Pemulihan Akses & Fasilitas', base: 28 },
    { id: 'SURAT', short: 'Surat Darurat', label: 'Surat & Dispensasi Darurat', base: 16 },
  ];

  const DISASTERS = ['Kabut Asap', 'Banjir', 'Tanah Longsor', 'Angin Kencang / Pohon Tumbang', 'Kekeringan / Krisis Air', 'Gempa Bumi'];
  const DISTRICTS = [
    { name: 'Gedung Rektorat', x: 282, y: 112 },
    { name: 'Kel. Sungai Pinang', x: 162, y: 186 },
    { name: 'Kel. Samarinda Ulu', x: 405, y: 84 },
    { name: 'Kel. Sungai Kunjang', x: 465, y: 192 },
    { name: 'Kel. Loa Janan Ilir', x: 118, y: 88 },
    { name: 'Kel. Palaran', x: 356, y: 230 },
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
  const TEAMS = [
    'Arif Wibowo · Tim BPBD Samarinda',
    'Tim Reaksi Cepat Alpha',
    'Unit Logistik Dinkes Samarinda',
    'Tim Sarana PUPR Samarinda',
    'Tim PDAM Tirta Kencana 01',
  ];

  const STATUS_META = {
    DIAJUKAN: { label: 'Diajukan', badge: 'badge-info', step: 0, owner: 'verifikator' },
    PERLU_REVISI: { label: 'Perlu Revisi', badge: 'badge-warning', step: 0, owner: 'warga' },
    PERSETUJUAN_INSTANSI: { label: 'Persetujuan Admin Instansi', badge: 'badge-brand', step: 1, owner: 'admin_instansi' },
    KEPUTUSAN_KOORDINATOR: { label: 'Menunggu keputusan pimpinan', badge: 'badge-warning', step: 2, owner: 'koordinator' },
    DITUGASKAN: { label: 'Ditugaskan ke Petugas', badge: 'badge-info', step: 3, owner: 'petugas' },
    VERIFIKASI_BUKTI: { label: 'Verifikasi Bukti', badge: 'badge-warning', step: 4, owner: 'verifikator' },
    SELESAI: { label: 'Selesai', badge: 'badge-success', step: 6, owner: null },
    DITOLAK: { label: 'Ditolak', badge: 'badge-danger', step: -1, owner: null },
  };

  const PROGRESS_STEPS = [
    { label: 'Diajukan', sub: 'Permohonan diterima' },
    { label: 'Verifikasi', sub: 'Kelengkapan diperiksa' },
    { label: 'Persetujuan Admin Instansi', sub: 'Admin Instansi meninjau' },
    { label: 'Keputusan Koordinator', sub: 'Keputusan akhir dicatat' },
    { label: 'Unggah bukti (Petugas)', sub: 'Dokumentasi pelaksanaan' },
    { label: 'Selesai', sub: 'Verifikasi bukti lolos' },
  ];

  const VIEW_BANNERS = {
    dashboard: { kicker: 'ULIN / DASHBOARD · KOTA SAMARINDA', title: 'Dashboard', sub: 'Ringkasan operasional layanan darurat publik Kota Samarinda.' },
    submit: { kicker: 'ULIN / PENGAJUAN · KOTA SAMARINDA', title: 'Pengajuan', sub: 'Siapkan permohonan darurat dengan 1 instansi penanggung jawab utama.' },
    queue: { kicker: 'ULIN / PERSETUJUAN · KOTA SAMARINDA', title: 'Persetujuan', sub: 'Tinjau permohonan darurat yang menunggu keputusan Anda.' },
    map: { kicker: 'ULIN / PETA RESPONS · KOTA SAMARINDA', title: 'Peta Respons', sub: 'Sebaran titik kejadian aktif lintas wilayah Kota Samarinda.' },
    execution: { kicker: 'ULIN / TINDAK LANJUT · KOTA SAMARINDA', title: 'Tindak Lanjut', sub: 'Catat pelaksanaan dan bukti pemenuhan di lapangan · Kota Samarinda.' },
    tracking: { kicker: 'ULIN / PELACAKAN · KOTA SAMARINDA', title: 'Pelacakan Permohonan', sub: 'Pantau status dan progres permohonan selama siaga darurat.' },
    audit: { kicker: 'ULIN / AUDIT TRAIL · KOTA SAMARINDA', title: 'Audit Trail', sub: 'Telusuri perubahan status, petugas, dan catatan keputusan · Kota Samarinda.' },
    notifications: { kicker: 'ULIN / NOTIFIKASI · KOTA SAMARINDA', title: 'Notifikasi', sub: 'Pusat notifikasi lintas peran untuk tiket aktif dan alur koordinasi Samarinda.' },
    settings: { kicker: 'ULIN / PENGATURAN · KOTA SAMARINDA', title: 'Pengaturan', sub: 'Profil akun aktif, tampilan, perangkat, dan manajemen Admin ULIN.' },
  };

  const VIEW_ROLES = {
    dashboard: ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    submit: ['warga', 'koordinator', 'admin_ulin'],
    queue: ['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    map: ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    execution: ['petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    tracking: ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    audit: ['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    notifications: ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'],
    settings: ['admin_ulin', 'koordinator'],
  };

  const DEVICE_MODES = {
    desktop: { label: 'Penuh / Laptop', width: '100%' },
    macbook: { label: 'MacBook 14"', width: '1280px' },
    tablet: { label: 'Tablet / iPad', width: '768px' },
    iphone: { label: 'iPhone (390px)', width: '390px' },
    android: { label: 'Android (412px)', width: '412px' },
  };

  const CHECK_ICON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const DOWNLOAD_ICON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  const PROMO_FLOW_LABELS = ['Ajukan', 'Verifikasi', 'Instansi', 'Bukti', 'Selesai'];
  const SCENE_TO_STEP = [0, 2, 3, 4];

  function ulinLogoSvg(size = 28, variant = 'dark') {
    const cls = variant === 'light' ? 'ulin-logo-svg ulin-logo-sidebar' : 'ulin-logo-svg';
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <rect class="ulin-logo-bg" width="48" height="48" rx="11"></rect>
      <rect class="ulin-logo-ring" x="1.5" y="1.5" width="45" height="45" rx="9.5" fill="none" stroke-width="1.5"></rect>
      <path class="ulin-logo-fg" d="M11 10H19V18L15 21L11 18V10Z"></path>
      <path class="ulin-logo-fg" d="M11 19L15 22L19 19V25L15 28L11 25V19Z"></path>
      <path class="ulin-logo-fg" d="M11 26L15 29L19 26V33L15 36.5L11 33V26Z"></path>
      <path class="ulin-logo-fg" d="M29 10H37V18L33 21L29 18V10Z"></path>
      <path class="ulin-logo-fg" d="M29 19L33 22L37 19V25L33 28L29 25V19Z"></path>
      <path class="ulin-logo-fg" d="M29 26L33 29L37 26V33L33 36.5L29 33V26Z"></path>
      <path class="ulin-logo-fg" d="M20 27H28V35.5L24 39.5L20 35.5V27Z"></path>
    </svg>`;
  }

  function ulinMarkLargeSvg() {
    return `<svg class="ulin-logo-large" width="260" height="290" viewBox="0 0 260 290" aria-hidden="true">
      <path class="ulin-mark-fg" d="M22 18H90V86L56 112L22 86V18Z"></path>
      <path class="ulin-mark-fg" d="M22 98L56 124L90 98V158L56 184L22 158V98Z"></path>
      <path class="ulin-mark-fg" d="M22 170L56 196L90 170V232L56 260L22 232V170Z"></path>
      <path class="ulin-mark-fg" d="M170 18H238V86L204 112L170 86V18Z"></path>
      <path class="ulin-mark-fg" d="M170 98L204 124L238 98V158L204 184L170 158V98Z"></path>
      <path class="ulin-mark-fg" d="M170 170L204 196L238 170V232L204 260L170 232V170Z"></path>
      <path class="ulin-mark-fg" d="M96 178H164V242L130 274L96 242V178Z"></path>
    </svg>`;
  }

  const WF_ICONS = {
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    camera: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    signal: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    drop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    med: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
    doc: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    warn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };

  function renderWorkflowFx(fx) {
    switch (fx) {
      case 'smoke':
        return '<span class="wf-smoke s1"></span><span class="wf-smoke s2"></span><span class="wf-smoke s3"></span><span class="wf-signal r1"></span><span class="wf-signal r2"></span>';
      case 'rain':
        return '<span class="wf-rain-drop d1"></span><span class="wf-rain-drop d2"></span><span class="wf-rain-drop d3"></span><span class="wf-rain-drop d4"></span><span class="wf-rain-drop d5"></span><span class="wf-rain-drop d6"></span><span class="wf-water-glint"></span><span class="wf-signal r1"></span><span class="wf-signal r2"></span>';
      case 'wind':
        return '<span class="wf-wind-line w1"></span><span class="wf-wind-line w2"></span><span class="wf-wind-line w3"></span><span class="wf-wind-line w4"></span><span class="wf-leaf l1"></span><span class="wf-leaf l2"></span><span class="wf-leaf l3"></span>';
      case 'drought':
        return '<span class="wf-heat-glow"></span><span class="wf-signal r1"></span><span class="wf-signal r2"></span>';
      case 'landslide':
        return '<span class="wf-dust-mote m1"></span><span class="wf-dust-mote m2"></span><span class="wf-dust-mote m3"></span><span class="wf-signal r1"></span><span class="wf-signal r2"></span>';
      case 'quake':
        return '<span class="wf-seismic q1"></span><span class="wf-seismic q2"></span><span class="wf-signal r1"></span><span class="wf-signal r2"></span>';
      case 'revise':
        return '<span class="wf-scan-line wf-scan-amber"></span><span class="wf-sparkle sp1"></span>';
      case 'verify':
        return '<span class="wf-scan-line"></span><span class="wf-sparkle sp1"></span><span class="wf-sparkle sp2"></span>';
      case 'evidence':
        return '<span class="wf-viewfinder"><i class="vf-c tl"></i><i class="vf-c tr"></i><i class="vf-c bl"></i><i class="vf-c br"></i></span><span class="wf-camera-flash"></span>';
      case 'evacuate':
      case 'clear':
        return '<span class="wf-viewfinder"><i class="vf-c tl"></i><i class="vf-c tr"></i><i class="vf-c bl"></i><i class="vf-c br"></i></span><span class="wf-camera-flash"></span><span class="wf-siren-glow"></span>';
      case 'done':
        return '<span class="wf-done-glow"></span><span class="wf-done-halo"></span><span class="wf-sparkle sp1"></span><span class="wf-sparkle sp2"></span>';
      default:
        return '';
    }
  }

  function renderWorkflowScene(cfg) {
    const tone = cfg.calloutTone || 'cream';
    const kb = cfg.kb || 'in';
    const iconSvg = cfg.icon ? (WF_ICONS[cfg.icon] || '') : '';
    const hasSub = Boolean(cfg.subline);
    return `
      <div class="wf-scene wf-fx-${esc(cfg.fx)} wf-kb-${esc(kb)}" role="img" aria-label="${esc(cfg.alt)}">
        <img class="wf-scene-img" src="${esc(cfg.img)}" alt="${esc(cfg.alt)}" width="960" height="432" loading="eager" decoding="async">
        <div class="wf-scene-tint" aria-hidden="true"></div>
        <div class="wf-fx-layer" aria-hidden="true">${renderWorkflowFx(cfg.fx)}</div>
        <div class="wf-callout pos-${esc(cfg.calloutPos)} tone-${esc(tone)}${hasSub ? '' : ' is-single'}">
          ${iconSvg ? `<span class="wf-callout-icon" aria-hidden="true">${iconSvg}</span>` : ''}
          <span class="wf-callout-text">
            <strong class="wf-callout-head">${esc(cfg.headline)}</strong>
            ${hasSub ? `<span class="wf-callout-sub">${esc(cfg.subline)}</span>` : ''}
          </span>
        </div>
      </div>`;
  }

  const PROMO_CASES = [
    {
      tab: 'Kabut Asap · ULIN-0151',
      badge: 'Kritis · SLA 4 jam',
      title: 'Ruang Aman Berfilter Udara',
      desc: 'Warga melaporkan kabut asap di Gedung Rektorat, sistem menetapkan 1 PJ utama (BPBD Kota Samarinda) dan koordinasi Dinkes serta Dishub.',
      category: 'EVAKUASI', disasterType: 'Kabut Asap', severity: 'darurat', affectedCount: 120, vulnerableGroups: ['lansia', 'balita'],
      district: 'Gedung Rektorat', leadAgency: 'BPBD Kota Samarinda', supportingAgencies: 'Dinkes Samarinda, Dishub Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Kabut Asap (1/4): Udara pekat di Gedung Rektorat, warga ajukan ruang aman HEPA.',
          img: 'images/workflow-scenes/asap-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/asap-1.webp?v=1',
            alt: 'Warga memakai masker melaporkan kabut asap di sekitar Gedung Rektorat melalui ponsel',
            fx: 'smoke',
            kb: 'in',
            calloutPos: 'right',
            calloutTone: 'cream',
            icon: 'signal',
            headline: 'Butuh ruang aman HEPA',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Kabut Asap (2/4): Verifikator & Admin Instansi cek kelengkapan dan stok.',
          img: 'images/workflow-scenes/asap-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/asap-2.webp?v=1',
            alt: 'Verifikator ULIN memeriksa kelengkapan laporan dan stok HEPA di posko',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'PJ: BPBD Samarinda',
            subline: 'Stok HEPA tersedia',
          }),
        },
        {
          label: '3. Bukti',
          subtitle: 'Kabut Asap (3/4): Petugas menyiapkan ruang B-201 & B-203 lalu mengunggah bukti.',
          img: 'images/workflow-scenes/asap-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/asap-3.webp?v=1',
            alt: 'Petugas menyiapkan unit penyaring udara HEPA dan memotret bukti verifikasi',
            fx: 'evidence',
            kb: 'in',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Unggah Bukti',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Kabut Asap (4/4): Verifikator loloskan bukti, laporan resmi ditutup.',
          img: 'images/workflow-scenes/asap-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/asap-4.webp?v=1',
            alt: 'Warga dan petugas tersenyum lega di ruang aman berfilter udara yang siap digunakan',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Ruang Aman Siap',
          }),
        },
      ],
    },
    {
      tab: 'Banjir Sungai Pinang',
      badge: 'Gerbang Verifikasi',
      title: 'Evakuasi Lansia Banjir',
      desc: 'Warga melaporkan genangan tinggi di Sungai Pinang, BPBD dan Damkar berkoordinasi mengevakuasi kelompok rentan.',
      category: 'EVAKUASI', disasterType: 'Banjir', severity: 'darurat', affectedCount: 14, vulnerableGroups: ['lansia', 'balita'],
      district: 'Kel. Sungai Pinang', leadAgency: 'BPBD Kota Samarinda', supportingAgencies: 'Damkar Kota Samarinda, Dinkes Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Banjir (1/4): Warga melaporkan genangan tinggi melalui ponsel.',
          img: 'images/workflow-scenes/banjir-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/banjir-1.webp?v=1',
            alt: 'Warga di teras rumah panggung Samarinda melaporkan banjir melalui ponsel saat hujan',
            fx: 'rain',
            kb: 'in',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'signal',
            headline: 'Lapor banjir',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Banjir (2/4): Prioritas Kritis ditetapkan dengan SLA 4 jam.',
          img: 'images/workflow-scenes/banjir-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/banjir-2.webp?v=1',
            alt: 'Verifikator ULIN meninjau peta banjir dan memberangkatkan tim evakuasi',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Prioritas Kritis',
            subline: 'Tim diberangkatkan',
          }),
        },
        {
          label: '3. Evakuasi',
          subtitle: 'Banjir (3/4): Mobil BPBD tiba dan petugas mengambil foto bukti.',
          img: 'images/workflow-scenes/banjir-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/banjir-3.webp?v=1',
            alt: 'Kendaraan tanggap darurat tiba di lokasi banjir dan petugas mengambil foto bukti',
            fx: 'evacuate',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Foto Bukti',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Banjir (4/4): Warga aman, bukti lolos verifikasi Verifikator.',
          img: 'images/workflow-scenes/banjir-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/banjir-4.webp?v=1',
            alt: 'Warga lansia dan keluarga aman di tempat perlindungan bersama petugas penyelamat',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Terverifikasi',
          }),
        },
      ],
    },
    {
      tab: 'Pohon Tumbang Palaran',
      badge: 'Koordinasi PUPR',
      title: 'Buka Akses Jalan Utama',
      desc: 'Dinas PUPR membersihkan pohon tumbang dibantu Dishub dan Damkar, lalu mengunggah foto bukti sebelum penutupan.',
      category: 'PEMULIHAN', disasterType: 'Angin Kencang / Pohon Tumbang', severity: 'tinggi', affectedCount: 40, vulnerableGroups: ['disabilitas'],
      district: 'Kel. Palaran', leadAgency: 'Dinas PUPR Samarinda', supportingAgencies: 'Dishub Samarinda, Damkar Kota Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Pohon Tumbang (1/4): Angin kencang menutup jalur menuju Puskesmas Palaran.',
          img: 'images/workflow-scenes/pohon-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/pohon-1.webp?v=1',
            alt: 'Pohon besar tumbang melintang menutup jalan di Palaran saat angin kencang',
            fx: 'wind',
            kb: 'in',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'signal',
            headline: 'Jalan tertutup pohon',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Pohon Tumbang (2/4): Tim Sarana PUPR ditugaskan sebagai PJ utama.',
          img: 'images/workflow-scenes/pohon-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/pohon-2.webp?v=1',
            alt: 'Verifikator ULIN memeriksa peta jalan dan menugaskan tim PUPR',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Tim PUPR Ditugaskan',
            subline: 'Akses segera dibuka',
          }),
        },
        {
          label: '3. Bersihkan',
          subtitle: 'Pohon Tumbang (3/4): Truk PUPR membersihkan puing dan unggah foto bukti.',
          img: 'images/workflow-scenes/pohon-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/pohon-3.webp?v=1',
            alt: 'Petugas dan truk utilitas PUPR membersihkan dahan pohon serta mengambil foto bukti bersih',
            fx: 'clear',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Bukti Bersih',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Pohon Tumbang (4/4): Jalan kembali lancar, tiket resmi ditutup.',
          img: 'images/workflow-scenes/pohon-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/pohon-4.webp?v=1',
            alt: 'Jalan aspal kembali bersih dan lalu lintas lancar di lingkungan Palaran',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Jalan Bersih & Lancar',
          }),
        },
      ],
    },
    {
      tab: 'Krisis Air Sungai Kunjang',
      badge: 'Logistik · PDAM',
      title: 'Distribusi Air Bersih Darurat',
      desc: 'Warga Sungai Kunjang melaporkan kekurangan air bersih, PDAM Tirta Kencana menyalurkan 12 jerigen air dengan dukungan BPBD.',
      category: 'LOGISTIK', disasterType: 'Kekeringan / Krisis Air', severity: 'tinggi', affectedCount: 38, vulnerableGroups: ['balita', 'lansia'],
      district: 'Kel. Sungai Kunjang', leadAgency: 'PDAM Tirta Kencana Samarinda', supportingAgencies: 'BPBD Kota Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Krisis Air (1/4): Ibu dan anak di Sungai Kunjang melaporkan kekurangan air bersih.',
          img: 'images/workflow-scenes/air-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/air-1.webp?v=1',
            alt: 'Warga di samping jerigen kosong melaporkan krisis air bersih melalui ponsel',
            fx: 'drought',
            kb: 'in',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'drop',
            headline: 'Butuh pasokan air bersih',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Krisis Air (2/4): Admin & Verifikator cek stok depo PDAM Tirta Kencana.',
          img: 'images/workflow-scenes/air-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/air-2.webp?v=1',
            alt: 'Petugas posko memeriksa stok air bersih di monitor',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'PJ: PDAM Tirta Kencana',
            subline: '12 jerigen siap dikirim',
          }),
        },
        {
          label: '3. Distribusi',
          subtitle: 'Krisis Air (3/4): Truk tangki tiba dan petugas mendokumentasikan serah terima.',
          img: 'images/workflow-scenes/air-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/air-3.webp?v=1',
            alt: 'Truk tangki air bersih menyalurkan jerigen dan petugas mengambil foto bukti serah terima',
            fx: 'evidence',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Foto Serah Terima',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Krisis Air (4/4): Pasokan air diterima warga, bukti lolos verifikasi.',
          img: 'images/workflow-scenes/air-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/air-4.webp?v=1',
            alt: 'Keluarga warga tersenyum lega menerima jerigen air bersih dari petugas',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Air Bersih Tersalurkan',
          }),
        },
      ],
    },
    {
      tab: 'Tanah Longsor Loa Janan',
      badge: 'Pengalihan · Dishub',
      title: 'Pengamanan Jalur Longsor',
      desc: 'Dishub Samarinda mengamankan dan mengalihkan arus lalu lintas sementara bersama Dinas PUPR serta BPBD di jalur bukit Loa Janan Ilir.',
      category: 'PEMULIHAN', disasterType: 'Tanah Longsor', severity: 'tinggi', affectedCount: 45, vulnerableGroups: ['lansia', 'disabilitas'],
      district: 'Kel. Loa Janan Ilir', leadAgency: 'Dinas Perhubungan Samarinda', supportingAgencies: 'Dinas PUPR Samarinda, BPBD Kota Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Tanah Longsor (1/4): Material lereng menutup sebagian badan jalan Loa Janan Ilir.',
          img: 'images/workflow-scenes/longsor-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/longsor-1.webp?v=1',
            alt: 'Warga memotret dan melaporkan longsor kecil di tepi jalan perbukitan Loa Janan',
            fx: 'landslide',
            kb: 'in',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'signal',
            headline: 'Longsor tutup tepi jalan',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Tanah Longsor (2/4): Dishub menetapkan rute pengalihan dan berkoordinasi dengan PUPR.',
          img: 'images/workflow-scenes/longsor-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/longsor-2.webp?v=1',
            alt: 'Petugas meninjau peta rute pengalihan lalu lintas melalui monitor dan radio',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'PJ: Dishub Samarinda',
            subline: 'Jalur segera dialihkan',
          }),
        },
        {
          label: '3. Tangani',
          subtitle: 'Tanah Longsor (3/4): Petugas memasang rambu pengaman dan loader membersihkan tanah.',
          img: 'images/workflow-scenes/longsor-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/longsor-3.webp?v=1',
            alt: 'Petugas Dishub mengatur lalu lintas sementara alat berat membersihkan tanah longsor',
            fx: 'clear',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Bukti Pengamanan',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Tanah Longsor (4/4): Lereng dipagari aman dan jalan kembali dilalui lancar.',
          img: 'images/workflow-scenes/longsor-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/longsor-4.webp?v=1',
            alt: 'Jalan perbukitan kembali bersih dengan pagar pengaman lereng yang rapi',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Akses Aman Terkendali',
          }),
        },
      ],
    },
    {
      tab: 'Gempa Bumi Samarinda Ulu',
      badge: 'Evakuasi · Damkar',
      title: 'Evakuasi & Tenda Darurat',
      desc: 'Pasca guncangan gempa di Samarinda Ulu, Damkar memimpin evakuasi ke titik kumpul aman bersama BPBD dan Dinas Kesehatan.',
      category: 'EVAKUASI', disasterType: 'Gempa Bumi', severity: 'darurat', affectedCount: 85, vulnerableGroups: ['lansia', 'balita', 'hamil'],
      district: 'Kel. Samarinda Ulu', leadAgency: 'Damkar Kota Samarinda', supportingAgencies: 'BPBD Kota Samarinda, Dinas Kesehatan Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Gempa Bumi (1/4): Warga keluar gedung menuju halaman terbuka dan melapor lewat ponsel.',
          img: 'images/workflow-scenes/gempa-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/gempa-1.webp?v=1',
            alt: 'Warga mengevakuasi diri dari gedung ke halaman terbuka sambil menelepon petugas',
            fx: 'quake',
            kb: 'in',
            calloutPos: 'right',
            calloutTone: 'cream',
            icon: 'signal',
            headline: 'Butuh evakuasi & tenda',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Gempa Bumi (2/4): Posko memverifikasi denah bangunan dan memberangkatkan regu Damkar.',
          img: 'images/workflow-scenes/gempa-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/gempa-2.webp?v=1',
            alt: 'Petugas posko memeriksa denah evakuasi bangunan dan menghubungi regu penyelamat',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'PJ: Damkar Samarinda',
            subline: 'Tim penyelamat meluncur',
          }),
        },
        {
          label: '3. Evakuasi',
          subtitle: 'Gempa Bumi (3/4): Regu Damkar mendampingi lansia ke tenda dan memotret titik kumpul.',
          img: 'images/workflow-scenes/gempa-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/gempa-3.webp?v=1',
            alt: 'Regu pemadam dan penyelamat mendampingi lansia menuju tenda darurat',
            fx: 'evacuate',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Foto Titik Kumpul',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Gempa Bumi (4/4): Seluruh warga aman di tenda pengungsian, bukti terverifikasi.',
          img: 'images/workflow-scenes/gempa-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/gempa-4.webp?v=1',
            alt: 'Warga dan lansia duduk aman di area tenda pengungsian taman bersama petugas',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Warga Aman di Tenda',
          }),
        },
      ],
    },
    {
      tab: 'Logistik Klinik · ULIN-0153',
      badge: 'Medis · Dinkes',
      title: 'Filter HEPA & Masker Klinik',
      desc: 'Dinas Kesehatan menyalurkan filter udara HEPA dan perlengkapan medis untuk melindungi ibu hamil, balita, dan lansia di klinik.',
      category: 'LOGISTIK', disasterType: 'Kabut Asap', severity: 'tinggi', affectedCount: 65, vulnerableGroups: ['balita', 'lansia', 'hamil'],
      district: 'Kel. Samarinda Ulu', leadAgency: 'Dinas Kesehatan Samarinda', supportingAgencies: 'BPBD Kota Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Logistik Klinik (1/4): Perawat mengajukan filter HEPA untuk ruang tunggu pasien rentan.',
          img: 'images/workflow-scenes/klinik-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/klinik-1.webp?v=1',
            alt: 'Perawat klinik bersama ibu hamil dan anak mengajukan kebutuhan filter udara melalui ponsel',
            fx: 'smoke',
            kb: 'in',
            calloutPos: 'right',
            calloutTone: 'cream',
            icon: 'med',
            headline: 'Butuh HEPA & masker klinik',
          }),
        },
        {
          label: '2. Verifikasi',
          subtitle: 'Logistik Klinik (2/4): Admin Dinkes memeriksa ketersediaan stok medis dan menyetujui.',
          img: 'images/workflow-scenes/klinik-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/klinik-2.webp?v=1',
            alt: 'Verifikator Dinas Kesehatan memeriksa stok logistik medis di komputer',
            fx: 'verify',
            kb: 'pan',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'PJ: Dinkes Samarinda',
            subline: 'Stok medis disetujui',
          }),
        },
        {
          label: '3. Kirim',
          subtitle: 'Logistik Klinik (3/4): Mobil logistik Dinkes mengantar unit HEPA dan merekam bukti terima.',
          img: 'images/workflow-scenes/klinik-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/klinik-3.webp?v=1',
            alt: 'Petugas kesehatan menurunkan kotak medis dan unit HEPA di depan klinik',
            fx: 'evidence',
            kb: 'pan',
            calloutPos: 'top-left',
            calloutTone: 'cream',
            icon: 'camera',
            headline: 'Bukti Penerimaan',
          }),
        },
        {
          label: '4. Selesai',
          subtitle: 'Logistik Klinik (4/4): Ruang tunggu bersih dan klinik siap melayani kelompok rentan.',
          img: 'images/workflow-scenes/klinik-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/klinik-4.webp?v=1',
            alt: 'Ibu hamil, anak, perawat, dan petugas tersenyum di ruang klinik berudara bersih',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Klinik Siaga Melayani',
          }),
        },
      ],
    },
    {
      tab: 'Surat Dispensasi · ULIN-0148',
      badge: 'Alur Revisi Data',
      title: 'Surat Keterangan Dispensasi',
      desc: 'Contoh alur khusus PERLU REVISI: warga mengajukan surat dispensasi kabut asap, melengkapi data RT/tujuan, hingga surat resmi terbit.',
      category: 'SURAT', disasterType: 'Kabut Asap', severity: 'sedang', affectedCount: 4, vulnerableGroups: ['balita'],
      district: 'Kel. Samarinda Ulu', leadAgency: 'BPBD Kota Samarinda', supportingAgencies: 'Dinas Kesehatan Samarinda',
      scenes: [
        {
          label: '1. Lapor',
          subtitle: 'Surat Dispensasi (1/4): Warga mengajukan surat keterangan terdampak kabut asap.',
          img: 'images/workflow-scenes/surat-1.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/surat-1.webp?v=1',
            alt: 'Orang tua bersama anak sekolah mengajukan permohonan surat dispensasi dari rumah',
            fx: 'smoke',
            kb: 'in',
            calloutPos: 'right',
            calloutTone: 'cream',
            icon: 'doc',
            headline: 'Ajukan surat dispensasi',
          }),
        },
        {
          label: '2. Revisi',
          subtitle: 'Surat Dispensasi (2/4): Verifikator meminta pelengkapan nomor RT dan tujuan surat.',
          img: 'images/workflow-scenes/surat-2.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/surat-2.webp?v=1',
            alt: 'Verifikator meminta perbaikan kelengkapan data alamat pada permohonan surat',
            fx: 'revise',
            kb: 'pan',
            calloutPos: 'top-right',
            calloutTone: 'cream',
            icon: 'warn',
            headline: 'Perlu Revisi Data',
            subline: 'Lengkapi nomor RT & tujuan',
          }),
        },
        {
          label: '3. Lengkapi',
          subtitle: 'Surat Dispensasi (3/4): Warga mengunggah data revisi, verifikator meloloskan berkas.',
          img: 'images/workflow-scenes/surat-3.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/surat-3.webp?v=1',
            alt: 'Warga mengirim ulang data alamat lengkap untuk diverifikasi posko',
            fx: 'verify',
            kb: 'in',
            calloutPos: 'right',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Data Terverifikasi',
          }),
        },
        {
          label: '4. Terbit',
          subtitle: 'Surat Dispensasi (4/4): Surat resmi terbit dan tiket selesai tercatat.',
          img: 'images/workflow-scenes/surat-4.webp?v=1',
          html: renderWorkflowScene({
            img: 'images/workflow-scenes/surat-4.webp?v=1',
            alt: 'Orang tua dan anak tersenyum menerima surat dispensasi resmi bersegel hijau',
            fx: 'done',
            kb: 'out',
            calloutPos: 'top-center',
            calloutTone: 'verified',
            icon: 'check',
            headline: 'Surat Resmi Terbit',
          }),
        },
      ],
    },
  ];

  function loadJson(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } }
  function loadPref(key, fallback, allowed) { try { const v = localStorage.getItem(key); return allowed.includes(v) ? v : fallback; } catch { return fallback; } }
  function savePref(key, val) { try { localStorage.setItem(key, val); } catch { /* ignore */ } }

  const savedUser = loadJson('ulin_user');
  const initialRole = savedUser && ROLES.some((r) => r.id === savedUser.role) ? savedUser.role : 'koordinator';
  const state = {
    view: 'landing',
    settingsTab: 'general',
    user: savedUser && ROLES.some((r) => r.id === savedUser.role) ? savedUser : null,
    role: initialRole,
    theme: loadPref('ulin_theme', 'light', ['light', 'dark']),
    device: 'desktop',
    requests: [],
    resources: [],
    adminOverview: null,
    adminUsers: [],
    adminError: '',
    selectedDistrict: 'ALL',
    selectedTicketId: null,
    focusTicketId: 'ULIN-0151',
    queueTab: 'mine',
    trackQuery: 'ULIN-0151',
    trackStatus: 'ALL',
    trackUrgency: 'ALL',
    trackSkeletonPreview: false,
    auditQuery: '',
    auditStatus: 'ALL',
    pendingEvidenceUrl: '',
    tourActive: false,
    onboardingStep: 0,
    promoIndex: 0,
    cartoonScene: 0,
    cartoonPlaying: true,
    promoCollapsed: loadPref('ulin_profile_collapsed', '0', ['0', '1']) === '1',
    submit: { category: 'EVAKUASI', disasterType: 'Kabut Asap', severity: 'darurat', affectedCount: 15, vulnerableGroups: [], district: DISTRICTS[0].name, leadAgency: AGENCIES[0], supportingAgencies: 'Dinkes Samarinda, Dishub Samarinda' },
    chatMessages: [{ who: 'bot', text: 'Selamat datang di Meja Bantu ULIN Kota Samarinda. Tulis kode tiket (contoh: ULIN-0151), tanyakan stok logistik posko, atau pilih topik cepat di bawah.', source: 'Catatan Posko ULIN', actions: [] }],
  };

  function esc(val) {
    return String(val ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtDateWita(iso) {
    if (!iso) return '-';
    try { return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' WITA'; } catch { return iso; }
  }
  function fmtTimeWita(iso) {
    if (!iso) return '-';
    try { return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); } catch { return iso; }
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
  function isActionRequired(item, role) {
    const meta = STATUS_META[item.status];
    if (!meta || !meta.owner) return false;
    if (role === 'admin_ulin') return ['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR', 'VERIFIKASI_BUKTI'].includes(item.status);
    return meta.owner === role;
  }
  function canView(view, role) {
    const allowed = VIEW_ROLES[view];
    return !allowed || allowed.includes(role);
  }
  function getFocusTicket() {
    return state.requests.find((r) => r.id === state.focusTicketId)
      || state.requests.find((r) => r.id === 'ULIN-0151')
      || state.requests.find((r) => isActionRequired(r, state.role))
      || state.requests[0]
      || null;
  }
  function toast(msg, type = 'info') {
    const box = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    box.appendChild(el);
    window.UlinA11y?.announce?.(msg);
    if (window.UlinA11y?.isDeafVisual?.()) {
      window.UlinA11y.showVisualNotice(msg, type, type === 'error' ? 'PERINGATAN' : type === 'success' ? 'BERHASIL' : 'NOTIFIKASI');
    }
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
    if (score >= 75) return { score, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#9f2d20', badge: 'badge-danger', reasons };
    if (score >= 52) return { score, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#8a5314', badge: 'badge-warning', reasons };
    return { score, level: 'SEDANG', label: 'Sedang', slaHours: 24, barColor: '#2d4f63', badge: 'badge-info', reasons };
  }
  function svgGauge(score, color, label) {
    const r = 40; const c = Math.PI * r;
    const filled = (Math.min(100, Math.max(0, Number(score) || 0)) / 100) * c;
    return `<div class="gauge"><svg viewBox="0 0 100 58"><path d="M10 52 A40 40 0 0 1 90 52" fill="none" stroke="var(--border-subtle)" stroke-width="10" stroke-linecap="round"></path><path d="M10 52 A40 40 0 0 1 90 52" fill="none" stroke="${esc(color || '#6e421b')}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${filled} ${c}"></path></svg><div class="gauge-num">${esc(score)}</div>${label ? `<div class="gauge-label">${esc(label)}</div>` : ''}</div>`;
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

  let localApiMode = false;
  async function api(url, opts = {}) {
    if (localApiMode && window.UlinLocalApi) {
      return window.UlinLocalApi.handle(url, opts);
    }
    try {
      const res = await fetch(url, { headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(opts.headers || {}) }, ...opts });
      const ctype = res.headers.get('content-type') || '';
      if (!ctype.includes('application/json')) {
        throw new TypeError('NON_JSON_RESPONSE');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || (data.errors ? Object.values(data.errors).flat()[0] : `HTTP ${res.status}`));
      return data;
    } catch (err) {
      const isNetworkOrStatic = err instanceof TypeError || /NON_JSON_RESPONSE|Failed to fetch|NetworkError/i.test(String(err?.message || ''));
      if (isNetworkOrStatic && window.UlinLocalApi) {
        localApiMode = true;
        return window.UlinLocalApi.handle(url, opts);
      }
      throw err;
    }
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
      if (pill) {
        pill.className = localApiMode ? 'conn-pill local' : 'conn-pill api';
        pill.textContent = localApiMode ? 'Mode Demo Lokal' : 'Terhubung';
      }
    } catch (e) {
      const pill = document.getElementById('conn-pill');
      if (pill) { pill.className = 'conn-pill local'; pill.textContent = 'Terputus'; }
      toast(`Gagal memuat data: ${e.message}`, 'error');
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

  function updateFavicon(theme) {
    const link = document.getElementById('ulin-favicon');
    if (!link) return;
    const isDark = theme === 'dark';
    const bg = isDark ? '#f5ead4' : '#3b2314';
    const fg = isDark ? '#1c120c' : '#efe3c8';
    const ring = isDark ? '#b8763a' : '#6e421b';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="${bg}"/><rect x="1.5" y="1.5" width="45" height="45" rx="10.5" fill="none" stroke="${ring}" stroke-width="2"/><path d="M11 10H19V18L15 21L11 18V10ZM11 19L15 22L19 19V25L15 28L11 25V19ZM11 26L15 29L19 26V33L15 36.5L11 33V26ZM29 10H37V18L33 21L29 18V10ZM29 19L33 22L37 19V25L33 28L29 25V19ZM29 26L33 29L37 26V33L33 36.5L29 33V26ZM20 27H28V35.5L24 39.5L20 35.5V27Z" fill="${fg}"/></svg>`;
    link.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(svg)}`);
  }

  function applyPrefs() {
    document.documentElement.setAttribute('data-theme', state.theme);
    updateFavicon(state.theme);
    window.UlinAvatar?.syncTheme?.();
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

  function buildRoleNotifications() {
    const ulin151 = state.requests.find((r) => r.id === 'ULIN-0151') || state.requests[0];
    const activeCode = ulin151 ? ulin151.id : 'ULIN-0151';
    const lowStock = state.resources.filter((r) => r.capacity > 0 && r.stock / r.capacity <= 0.3);
    const revItem = state.requests.find((r) => r.status === 'PERLU_REVISI');
    const verifyEvItem = state.requests.find((r) => r.status === 'VERIFIKASI_BUKTI');
    const verItem = state.requests.find((r) => r.status === 'DIAJUKAN');
    const instItem = state.requests.find((r) => r.status === 'PERSETUJUAN_INSTANSI');
    const assignedItem = state.requests.find((r) => r.status === 'DITUGASKAN');

    return [
      {
        roleId: 'warga',
        title: 'Warga · Dina Pratiwi',
        count: (revItem ? 1 : 0) + (ulin151 ? 1 : 0),
        items: [
          { ticketId: activeCode, title: `Status ${activeCode} diperbarui`, sub: ulin151 ? (STATUS_META[ulin151.status]?.label || ulin151.status) : 'Menunggu proses' },
          revItem
            ? { ticketId: revItem.id, title: `Permohonan perlu revisi: ${revItem.id}`, sub: revItem.title }
            : { ticketId: activeCode, title: 'Konfirmasi pengajuan diterima', sub: `Diteruskan ke ${ulin151?.leadAgency || 'BPBD Kota Samarinda'}` },
          { ticketId: activeCode, title: 'Koordinasi instansi tercatat', sub: (ulin151?.supportingAgencies || []).join(' & ') || 'BPBD Kota Samarinda' },
        ],
      },
      {
        roleId: 'petugas',
        title: 'Petugas · Arif Wibowo',
        count: state.requests.filter((r) => r.status === 'DITUGASKAN').length + (verifyEvItem ? 1 : 0),
        items: [
          assignedItem
            ? { ticketId: assignedItem.id, title: `Penugasan lapangan: ${assignedItem.id}`, sub: assignedItem.title }
            : { ticketId: activeCode, title: `Siaga penugasan: ${activeCode}`, sub: 'Menunggu keputusan Koordinator' },
          verifyEvItem
            ? { ticketId: verifyEvItem.id, title: `Menunggu verifikasi bukti: ${verifyEvItem.id}`, sub: 'Telah diunggah dan antre periksa Verifikator' }
            : { ticketId: activeCode, title: 'Gerbang verifikasi bukti aktif', sub: 'Bukti wajib lolos Verifikator sebelum ditutup' },
          { ticketId: activeCode, title: 'Kesiapan stok logistik', sub: `${lowStock.length} item posko di bawah 30%` },
        ],
      },
      {
        roleId: 'verifikator',
        title: 'Verifikator · Rina Mahendra',
        count: state.requests.filter((r) => r.status === 'DIAJUKAN' || r.status === 'VERIFIKASI_BUKTI').length,
        items: [
          verItem
            ? { ticketId: verItem.id, title: `Antrean verifikasi: ${verItem.id}`, sub: 'Periksa kelengkapan pengajuan & instansi utama' }
            : { ticketId: activeCode, title: 'Kelengkapan pengajuan tervalidasi', sub: `Diteruskan ke Admin Instansi (${activeCode})` },
          verifyEvItem
            ? { ticketId: verifyEvItem.id, title: `Gerbang verifikasi bukti: ${verifyEvItem.id}`, sub: 'Periksa foto bukti sebelum penutupan' }
            : { ticketId: activeCode, title: 'Tidak ada bukti menunggu', sub: 'Semua bukti telah diperiksa' },
          { ticketId: activeCode, title: 'Koordinasi terpantau', sub: `PJ Utama: ${ulin151?.leadAgency || 'BPBD Kota Samarinda'}` },
        ],
      },
      {
        roleId: 'admin_instansi',
        title: 'Admin Instansi · Bapak Satria',
        count: state.requests.filter((r) => r.status === 'PERSETUJUAN_INSTANSI').length + (lowStock.length ? 1 : 0),
        items: [
          instItem
            ? { ticketId: instItem.id, title: `Persetujuan Tk. 1 menunggu: ${instItem.id}`, sub: instItem.title }
            : { ticketId: activeCode, title: `Kesiapan instansi: ${activeCode}`, sub: 'Sumber daya dan ruang telah ditinjau' },
          { ticketId: activeCode, title: 'Koordinasi pendukung tercatat', sub: (ulin151?.supportingAgencies || []).join(' & ') || 'Siap mendukung' },
          { ticketId: activeCode, title: 'Stok gudang posko', sub: lowStock.length ? `${lowStock[0].name} menipis (${lowStock[0].stock})` : 'Seluruh stok aman' },
        ],
      },
      {
        roleId: 'koordinator',
        title: 'Koordinator · Ibu Ratna',
        count: state.requests.filter((r) => r.status === 'KEPUTUSAN_KOORDINATOR').length + (revItem ? 1 : 0),
        items: [
          { ticketId: activeCode, title: `Keputusan akhir: ${activeCode}`, sub: ulin151?.status === 'KEPUTUSAN_KOORDINATOR' ? 'Siap ditetapkan (Setujui / Revisi / Tolak)' : (STATUS_META[ulin151?.status]?.label || '') },
          revItem
            ? { ticketId: revItem.id, title: `Permohonan revisi: ${revItem.id}`, sub: revItem.title }
            : { ticketId: activeCode, title: 'Tidak ada revisi terbuka', sub: 'Alur berjalan lancar' },
          { ticketId: activeCode, title: `Antrean prioritas: ${ulin151?.district || 'Gedung Rektorat'}`, sub: `${ulin151?.urgency?.label || 'Kritis'} · ${ulin151?.sla?.label || ''}` },
        ],
      },
      {
        roleId: 'admin_ulin',
        title: 'Admin ULIN · Ibu Ratna',
        count: state.requests.length ? Math.min(9, state.requests.length) : 0,
        items: [
          { ticketId: activeCode, title: `Ringkasan audit: ${state.requests.length} tiket`, sub: 'Perubahan status & unggah bukti tercatat' },
          { ticketId: activeCode, title: 'Status sistem & RBAC: Aktif', sub: '6 peran aktif tanpa anomali hak akses' },
          { ticketId: activeCode, title: `Filter Audit Trail: ${activeCode}`, sub: 'Log keputusan dan bukti siap ditelusuri' },
        ],
      },
    ];
  }

  function syncChrome() {
    const r = roleObj(state.role);
    const pending = state.requests.filter((t) => isActionRequired(t, state.role)).length;
    const notifGroups = buildRoleNotifications();
    const myGroup = notifGroups.find((g) => g.roleId === state.role);
    const notifTotal = myGroup ? myGroup.count : pending;

    const full = state.view === 'landing' || state.view === 'auth' || state.view === 'register';
    document.getElementById('fullbleed-region').hidden = !full;
    document.getElementById('workspace-layout').hidden = full;
    document.getElementById('role-select').value = state.role;
    document.getElementById('mobile-role-chip').textContent = r.short;
    document.getElementById('banner-role-pill').textContent = state.user ? `${state.user.name} · ${r.short}` : `${r.demoName} · ${r.short}`;

    const badge = document.getElementById('sidebar-queue-count');
    if (badge) { badge.textContent = String(pending); badge.hidden = pending === 0; }
    const nBadge = document.getElementById('notif-count');
    if (nBadge) { nBadge.textContent = String(notifTotal); nBadge.hidden = notifTotal === 0; }

    document.querySelectorAll('.utility-strip [data-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === state.view && !(state.view === 'settings' && state.settingsTab === 'admin'));
    });
    document.getElementById('btn-util-admin').classList.toggle('active', state.view === 'settings' && state.settingsTab === 'admin');

    document.querySelectorAll('.figma-sidebar .nav-item[data-view]').forEach((b) => {
      const roles = (b.getAttribute('data-roles') || '').split(',').filter(Boolean);
      b.hidden = roles.length > 0 && !roles.includes(state.role);
      b.classList.toggle('active', b.getAttribute('data-view') === state.view);
    });

    if (!full) {
      const info = VIEW_BANNERS[state.view] || VIEW_BANNERS.dashboard;
      const bannerEl = document.querySelector('.page-banner');
      if (bannerEl) bannerEl.classList.toggle('is-dashboard', state.view === 'dashboard');
      const kickerEl = document.getElementById('banner-kicker');
      const titleEl = document.getElementById('banner-title');
      const subEl = document.getElementById('banner-sub');
      if (state.view === 'dashboard') {
        const waiting = state.requests.filter((t) => isActionRequired(t, state.role)).length;
        kickerEl.textContent = info.kicker;
        titleEl.textContent = waiting > 0 ? `${waiting} keputusan menunggu Anda` : 'Siaga & Terkendali';
        subEl.textContent = `Siaga Kota Samarinda · Peran aktif: ${r.label}.`;
      } else if (state.view === 'settings' && state.settingsTab === 'admin') {
        kickerEl.textContent = 'ULIN / ADMIN ULIN · KOTA SAMARINDA';
        titleEl.textContent = 'Admin ULIN Panel';
        subEl.textContent = 'Kelola konfigurasi sistem, 6 peran pengguna, dan pemantauan layanan.';
      } else {
        kickerEl.textContent = info.kicker;
        titleEl.textContent = info.title;
        subEl.textContent = info.sub;
      }
    }
  }

  const TOUR_STEPS = [
    {
      title: '1. Buka Menu Pengajuan',
      desc: 'Untuk membuat laporan bantuan, klik menu <strong>Pengajuan</strong> yang disorot di panel kiri.',
      cue: 'Klik menu "Pengajuan" yang disorot',
      selector: '.figma-sidebar [data-view="submit"]',
      view: 'dashboard',
      ensureRole: 'warga',
      openSidebarIfNarrow: true,
    },
    {
      title: '2. Pilih Jenis Bantuan',
      desc: 'Pilih salah satu <strong>kategori layanan</strong>. Skor prioritas dan target SLA di panel kanan akan menyesuaikan otomatis.',
      cue: 'Pilih salah satu kategori layanan',
      selector: '.cat-picker',
      view: 'submit',
    },
    {
      title: '3. Tetapkan 1 PJ Utama dan Kirim',
      desc: 'Isi judul, instansi penanggung jawab utama, lokasi di Samarinda, dan rincian kebutuhan, atau gunakan tombol isi contoh di bawah.',
      cue: 'Klik tombol "Kirim Permohonan"',
      selector: '#btn-submit-request',
      view: 'submit',
      helper: 'fill-sample',
    },
    {
      title: '4. Lihat Kartu & Progres',
      desc: 'Klik <strong>kartu prioritas atau tiket</strong> untuk melihat progres 6 tahap, tata kelola instansi, bukti foto, atau cetak PDF.',
      cue: 'Klik kartu tiket atau tekan Lanjut',
      selector: '.ulin-priority-bar, .ticket-row',
      view: 'dashboard',
    },
    {
      title: '5. Asisten ULIN',
      desc: 'Klik tombol <strong>Asisten</strong> di pojok kanan bawah untuk mengecek tiket seperti <code>ULIN-0151</code>, stok posko, atau panduan alur.',
      cue: 'Klik tombol "Asisten" di pojok kanan bawah',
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
      hl.style.width = '0px'; hl.style.height = '0px'; hl.style.top = '-999px'; hl.style.left = '-999px';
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
    hl.style.top = `${top}px`; hl.style.left = `${left}px`; hl.style.width = `${width}px`; hl.style.height = `${height}px`;

    const pw = pop.offsetWidth || 340;
    const ph = pop.offsetHeight || 220;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let pLeft = r.left;
    let pTop = r.bottom + 16;

    if (step.isChatStep) { pLeft = vw - pw - 20; pTop = r.top - ph - 22; }
    else if (r.right + pw + 24 < vw && r.left < 280) { pLeft = r.right + 18; pTop = r.top; }
    else if (pTop + ph > vh - 14) { pTop = r.top - ph - 16; }
    pTop = Math.max(12, Math.min(vh - ph - 12, pTop));
    pLeft = Math.max(12, Math.min(vw - pw - 12, pLeft));
    pop.style.left = `${Math.round(pLeft)}px`;
    pop.style.top = `${Math.round(pTop)}px`;
  }

  function showTourStep(idx) {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
    state.onboardingStep = clamped;
    const step = TOUR_STEPS[clamped];

    if (step.ensureRole && !canView(step.view || 'submit', state.role)) {
      state.role = step.ensureRole;
    }
    if (step.isChatStep) document.getElementById('ticket-drawer').hidden = true;
    if (step.view && state.view !== step.view) {
      state.view = step.view;
      syncChrome();
      renderView();
    } else {
      syncChrome();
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
    document.getElementById('btn-tour-next').textContent = clamped === TOUR_STEPS.length - 1 ? 'Buka Asisten' : 'Lanjut';

    const helperBox = document.getElementById('tour-helper');
    if (step.helper === 'fill-sample') {
      helperBox.innerHTML = '<button type="button" class="btn btn-secondary btn-sm" id="btn-tour-fill-sample" style="width:100%">Isi Contoh Formulir</button>';
      document.getElementById('btn-tour-fill-sample').addEventListener('click', () => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        setVal('f-title', 'Permintaan masker N95 Posko Samarinda Ulu');
        setVal('f-unit', 'Posko Warga Samarinda Ulu');
        setVal('f-lead', 'BPBD Kota Samarinda');
        setVal('f-support', 'Dinkes Samarinda, Dishub Samarinda');
        setVal('f-name', state.user?.name || 'Dina Pratiwi');
        setVal('f-district', 'Kel. Samarinda Ulu');
        setVal('f-desc', 'Kabut asap meningkat di sekitar fasilitas umum sehingga dibutuhkan masker N95 segera.');
        validateSubmitForm();
        toast('Contoh formulir telah diisi. Klik Kirim Permohonan untuk melanjutkan.', 'success');
        setTimeout(positionTour, 60);
      });
    } else {
      helperBox.innerHTML = '';
    }

    document.getElementById('btn-open-chat').classList.toggle('spotlight', Boolean(step.isChatStep));
    const target = document.querySelector(step.selector);
    if (target && !step.isChatStep) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(positionTour, 90);
    setTimeout(positionTour, 360);
  }

  function openOnboarding(startStep = 0) {
    state.tourActive = true;
    document.getElementById('tour-dont-show').checked = loadPref('ulin_tutorial_done', '0', ['0', '1']) === '1';
    document.getElementById('tour-layer').hidden = false;
    showTourStep(startStep);
  }
  function maybeOpenOnboarding() {
    if (loadPref('ulin_tutorial_done', '0', ['0', '1']) !== '1') {
      setTimeout(() => openOnboarding(0), 250);
    }
  }
  function closeOnboarding() {
    state.tourActive = false;
    savePref('ulin_tutorial_done', document.getElementById('tour-dont-show').checked ? '1' : '0');
    document.getElementById('tour-layer').hidden = true;
    document.getElementById('btn-open-chat').classList.remove('spotlight');
  }

  function closeSidebar() {
    document.getElementById('figma-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').hidden = true;
  }
  async function navigate(view) {
    let redirectedMsg = '';
    if (!canView(view, state.role) && !['landing', 'auth', 'register'].includes(view)) {
      redirectedMsg = 'Menu tersebut khusus peran lain. Dialihkan ke Dashboard.';
      toast(redirectedMsg, 'info');
      view = 'dashboard';
    }
    state.view = view;
    closeSidebar();
    if (view === 'settings' && state.settingsTab === 'admin') await loadAdminData();
    syncChrome();
    renderView();
    const bannerInfo = VIEW_BANNERS[view];
    const pageName = bannerInfo ? bannerInfo.title : (view === 'landing' ? 'Beranda Publik' : view === 'auth' ? 'Masuk' : view === 'register' ? 'Daftar Akun' : view);
    window.UlinA11y?.announce?.(redirectedMsg || `Halaman berpindah ke ${pageName}.`);
    window.scrollTo({ top: 0, behavior: window.UlinA11y?.isReducedMotion?.() ? 'auto' : 'smooth' });
  }

  function renderTicketRow(item) {
    const meta = STATUS_META[item.status] || { label: item.status, badge: 'badge-neutral', step: 0 };
    const urg = item.urgency || { score: 0, label: 'Sedang', badge: 'badge-info', barColor: '#2d4f63' };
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
          <div class="ticket-meta"><span>${esc(item.district)}</span><span>· PJ: ${esc(item.leadAgency || 'BPBD Kota Samarinda')}</span>${item.supportingAgencies?.length ? `<span>· Pendukung: ${esc(item.supportingAgencies.join(', '))}</span>` : ''}</div>
          <div class="mini-stepper" aria-hidden="true">${dots}</div>
        </div>
        ${svgGauge(urg.score, urg.barColor, urg.label)}
      </button>`;
  }

  function renderMapSvg() {
    const pins = DISTRICTS.map((d) => {
      const items = state.requests.filter((r) => r.district === d.name && r.status !== 'SELESAI' && r.status !== 'DITOLAK');
      const hasCrit = items.some((r) => r.urgency?.level === 'KRITIS');
      const color = hasCrit ? '#faf5e8' : items.length ? '#d9c7a3' : '#785942';
      const textCol = '#3b2314';
      const selected = state.selectedDistrict === d.name || (state.selectedDistrict === 'ALL' && d.name === 'Gedung Rektorat');
      return `
        <g class="map-pin${hasCrit ? ' is-crit' : items.length ? ' is-active' : ' is-empty'}${selected ? ' is-selected' : ''}" data-map-district="${esc(d.name)}" role="button" tabindex="0">
          ${items.length ? `<circle cx="${d.x}" cy="${d.y}" r="14" fill="${color}" opacity="0.32" class="map-pin-ring"></circle>` : ''}
          <circle class="map-pin-circle" cx="${d.x}" cy="${d.y}" r="${selected ? 12 : 9}" fill="${hasCrit ? '#6e421b' : color}" stroke="#faf5e8" stroke-width="${selected ? 3 : 2}"></circle>
          <text class="map-pin-count" x="${d.x}" y="${d.y + 4}" text-anchor="middle" fill="${hasCrit ? '#faf5e8' : textCol}" font-size="9.5" font-weight="800">${items.length}</text>
          <rect class="map-pin-label-bg" x="${d.x - 56}" y="${d.y + 15}" width="112" height="20" rx="6" fill="#faf5e8" stroke="${selected ? '#6e421b' : '#d9c7a3'}" stroke-width="1.5"></rect>
          <text class="map-pin-label-text" x="${d.x}" y="${d.y + 28}" text-anchor="middle" fill="#3b2314" font-size="9" font-weight="700">${esc(d.name.replace('Kel. ', ''))}</text>
        </g>`;
    }).join('');
    return `
      <svg viewBox="0 0 600 290" class="map-svg" role="img" aria-label="Peta respons Kota Samarinda">
        <defs><pattern id="ulin-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(239,227,200,0.08)" stroke-width="1"></path></pattern></defs>
        <rect class="map-bg-rect" width="600" height="290" fill="url(#ulin-grid)"></rect>
        <path d="M0 195 Q160 155 310 185 T600 158" fill="none" stroke="rgba(110,66,27,0.65)" stroke-width="18"></path>
        <path d="M190 0 Q208 130 220 290" fill="none" stroke="rgba(239,227,200,0.58)" stroke-width="3"></path>
        <path d="M0 120 Q280 105 600 96" fill="none" stroke="rgba(239,227,200,0.58)" stroke-width="3"></path>
        <rect x="216" y="42" width="115" height="62" rx="4" fill="rgba(110,66,27,0.38)"></rect>
        <rect x="348" y="138" width="90" height="58" rx="4" fill="rgba(110,66,27,0.32)"></rect>
        <rect x="78" y="140" width="84" height="44" rx="4" fill="rgba(110,66,27,0.3)"></rect>
        <rect class="map-title-bg" x="14" y="12" width="150" height="24" rx="12" fill="rgba(36,20,11,0.75)" stroke="rgba(239,227,200,0.55)"></rect>
        <text class="map-title-text" x="89" y="28" text-anchor="middle" fill="#faf5e8" font-size="10" font-weight="700">Peta respons Samarinda</text>
        ${pins}
      </svg>`;
  }

  /* ---------- ULIN BERANDA PUBLIK ---------- */
  function renderLanding() {
    const total = state.requests.length;
    const active = state.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK');
    const done = state.requests.filter((r) => r.status === 'SELESAI').length;
    const pct = total ? Math.round((done / total) * 100) : 100;
    const feed = active.slice(0, 3).map((r, i) => `
      <div class="fig-feed-item"><span class="fig-feed-dot">${i + 1}</span><div><strong>${esc(r.id)}</strong><br><small style="color:#785942">${esc(r.district)}</small></div></div>`).join('');

    return `
      <div class="fig-landing">
        <nav class="fig-land-nav">
          <button type="button" class="fig-land-brand" data-go="landing">${ulinLogoSvg(30, 'dark')} <span>ULIN</span></button>
          <div class="fig-land-links">
            <button type="button" class="active" data-go="landing">Beranda</button>
            <button type="button" data-go="tracking">Fitur</button>
            <button type="button" data-go="map">Tentang</button>
            <button type="button" data-go="auth">FAQ</button>
          </div>
          <button type="button" class="btn btn-plum btn-sm" data-go="auth">Get Started</button>
        </nav>

        <section class="fig-hero">
          <div class="fig-hero-arc" aria-hidden="true"></div>
          <div class="fig-hero-glow" aria-hidden="true"></div>
          <div class="fig-hero-inner">
            <div>
              <div class="fig-pill-tag"><span class="pill-dot" aria-hidden="true"></span>Platform Tata Kelola Darurat</div>
              <h1 class="fig-hero-title">Siaga Saat<br><em>Dibutuhkan.</em></h1>
              <p class="fig-hero-desc">ULIN membantu organisasi mengelola permohonan, mengoordinasikan respons, dan melacak setiap tindakan secara transparan, juga saat situasi genting.</p>
              <div class="fig-hero-cta">
                <button type="button" class="btn btn-primary btn-lg" data-go="submit">Jelajahi Platform</button>
                <button type="button" class="fig-demo-link" data-go="dashboard">Lihat Demo <span aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg></span></button>
              </div>
            </div>
            <div class="fig-mock-window">
              <div class="fig-mock-side">
                <strong>${ulinLogoSvg(20, 'light')} ULIN</strong>
                <span class="on">Dashboard</span>
                <span>Pengajuan</span>
                <span>Persetujuan</span>
                <span>Peta Respons</span>
                <span>Laporan</span>
              </div>
              <div class="fig-mock-main">
                <div class="fig-mock-kpis">
                  <div class="fig-mock-kpi"><strong>${active.length}</strong><small>Permohonan Mendesak</small></div>
                  <div class="fig-mock-kpi"><strong>${total}</strong><small>Total Pengajuan</small></div>
                  <div class="fig-mock-kpi"><strong>${pct}%</strong><small>Tingkat Penyelesaian</small></div>
                </div>
                <div class="fig-mock-body">
                  <div class="fig-mock-map">Samarinda · ${active.length} titik aktif</div>
                  <div class="fig-mock-feed"><strong>Alur Persetujuan</strong>${feed || '<small>Menunggu data...</small>'}</div>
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
              <span>Permohonan diarahkan ke 1 instansi penanggung jawab utama.</span>
            </div>
            <div class="fig-feat">
              <span class="fig-feat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>
              <strong>Pelacakan Transparan</strong>
              <span>Pantau status hingga lolos gerbang verifikasi bukti.</span>
            </div>
            <div class="fig-feat">
              <span class="fig-feat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
              <strong>Keputusan Berbasis Data</strong>
              <span>Ambil keputusan dari riwayat audit dan ketersediaan stok posko.</span>
            </div>
            <div class="fig-org-block">
              <h3>Satu alur untuk seluruh organisasi</h3>
              <p>Satu laporan memiliki satu penanggung jawab utama. Instansi pendukung ikut bergerak, sementara keputusan dan bukti tetap tercatat.</p>
            </div>
          </div>
          <div class="fig-disclaimer">ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.</div>
        </section>
      </div>`;
  }

  /* ---------- ULIN LOGIN & REGISTER SPLIT ---------- */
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
          <div class="auth-left-ulin-mark">${ulinMarkLargeSvg()}</div>
          <div class="auth-left-copy">
            <h1>Siaga Saat Dibutuhkan.</h1>
            <p>Permohonan, persetujuan, dan tindak lanjut darurat dalam satu alur yang tercatat.</p>
          </div>
        </div>
        <div class="auth-right">
          <div class="auth-form-wrap">
            <div class="auth-brand">${ulinLogoSvg(30, 'dark')} <span>ULIN</span></div>
            <h2 class="auth-heading">Selamat Datang Kembali</h2>
            <p class="auth-sub">Gunakan akun institusi ULIN · Kota Samarinda.</p>
            <form id="login-form">
              <div class="form-group">
                <label class="form-label" for="login-id">Email atau Username</label>
                <input id="login-id" class="input" required placeholder="ratna@ulin.samarinda.go.id atau ratna" autocomplete="username">
              </div>
              <div class="form-group">
                <label class="form-label" for="login-pw">Kata Sandi</label>
                <div class="pw-wrap">
                  <input id="login-pw" type="password" class="input" required placeholder="Masukkan kata sandi" autocomplete="current-password" style="padding-right:76px">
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
              <small>Pilih peran untuk isi akun demo otomatis:</small>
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
          <div class="auth-left-ulin-mark">${ulinMarkLargeSvg()}</div>
          <div class="auth-left-copy">
            <h1>Bergabung dengan ULIN.</h1>
            <p>Buat akun warga atau petugas untuk mengajukan, memverifikasi, dan memantau bantuan darurat di Kota Samarinda.</p>
          </div>
        </div>
        <div class="auth-right">
          <div class="auth-form-wrap">
            <div class="auth-brand">${ulinLogoSvg(30, 'dark')} <span>ULIN</span></div>
            <h2 class="auth-heading">Buat Akun Baru</h2>
            <p class="auth-sub">Daftar akun institusi atau warga · Kota Samarinda.</p>
            <form id="register-form">
              <div class="form-group">
                <label class="form-label" for="reg-name">Nama Lengkap</label>
                <input id="reg-name" class="input" required minlength="3" placeholder="Nama lengkap Anda">
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label" for="reg-user">Username</label>
                  <input id="reg-user" class="input" required minlength="3" placeholder="dina_pratiwi">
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
                <input id="reg-email" type="email" class="input" required placeholder="nama@ulin.samarinda.go.id">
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

  /* ---------- PROMO / CARTOON PANEL (ESPRESSO & KREM) ---------- */
  function preloadNextPromoScene(scenes, idx) {
    if (!Array.isArray(scenes) || !scenes.length) return;
    const next = scenes[(idx + 1) % scenes.length];
    if (next && next.img) {
      const pre = new Image();
      pre.src = next.img;
    }
  }

  function renderPromoPanel() {
    const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
    const scenes = c.scenes;
    const sc = scenes[state.cartoonScene] || scenes[0];
    preloadNextPromoScene(scenes, state.cartoonScene);
    const activeStep = SCENE_TO_STEP[state.cartoonScene] ?? 0;
    const pct = Math.round(((activeStep + 1) / PROMO_FLOW_LABELS.length) * 100);
    const bars = scenes.map((_, i) => {
      const cls = i < state.cartoonScene ? 'done' : i === state.cartoonScene && state.cartoonPlaying ? 'active' : '';
      return `<button type="button" class="cartoon-bar ${cls}" data-ct-scene="${i}" aria-label="Adegan ${i + 1}"><span></span></button>`;
    }).join('');
    const nodes = PROMO_FLOW_LABELS.map((lbl, i) => {
      const cls = i < activeStep ? 'done' : i === activeStep ? 'now' : '';
      return `<div class="promo-node ${cls}" data-promo-node="${i}"><span>${i < activeStep ? CHECK_ICON_SVG : i + 1}</span>${esc(lbl)}</div>`;
    }).join('');
    return `
      <section id="resili-promo-card" class="promo-card" aria-label="Simulasi alur ULIN Kota Samarinda">
        <div class="promo-head">
          <div class="promo-brand">
            <span class="promo-pulse-badge" aria-hidden="true">${ulinLogoSvg(24, 'light')}</span>
            <div>
              <h2 class="promo-title">Cara Kerja ULIN di Samarinda</h2>
              <p class="promo-tagline">Satu penanggung jawab utama, koordinasi tercatat. 8 skenario mencakup seluruh layanan, bencana, wilayah, dan instansi ULIN.</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="promo-live-pill"><i class="promo-live-dot"></i> ${state.cartoonPlaying ? 'Sedang Diputar' : 'Dijeda'}</span>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-promo-toggle">${state.promoCollapsed ? 'Tampilkan' : 'Sembunyikan'}</button>
          </div>
        </div>
        ${state.promoCollapsed ? '' : `
          <div class="promo-body">
            <div class="promo-tabs" role="tablist" aria-label="Pilih skenario ULIN">
              ${PROMO_CASES.map((item, idx) => `<button type="button" role="tab" aria-selected="${idx === state.promoIndex}" class="promo-tab ${idx === state.promoIndex ? 'active' : ''}" data-promo-idx="${idx}">${esc(item.tab)}</button>`).join('')}
            </div>
            <div class="cartoon-player ${state.cartoonPlaying ? '' : 'is-paused'}" id="cartoon-player">
              <div class="cartoon-bars" id="cartoon-bars">${bars}</div>
              <div class="cartoon-viewport" id="cartoon-viewport">${sc.html || sc.svg}</div>
              <div class="cartoon-subtitle" id="cartoon-subtitle">${esc(sc.subtitle)}</div>
              <div class="cartoon-controls">
                <button type="button" class="btn btn-primary btn-sm" id="btn-ct-play" style="display:inline-flex;align-items:center;gap:6px">${state.cartoonPlaying ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Jeda</span>' : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg><span>Putar</span>'}</button>
                <div class="cartoon-chapters">
                  ${scenes.map((item, i) => `<button type="button" class="chip-btn" style="${i === state.cartoonScene ? 'background:var(--plum-800);color:#faf5e8;border-color:var(--plum-800)' : ''}" data-ct-scene="${i}">${esc(item.label)}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="promo-stage">
              <div class="promo-flow-wrap">
                <div class="promo-progress-track"><span class="promo-progress-fill" id="promo-progress-fill" style="width:${pct}%"></span></div>
                <div class="promo-flow">${nodes}</div>
                <small style="color:var(--text-muted);font-size:11px;text-align:center">Tahapan alur mengikuti adegan yang sedang diputar.</small>
              </div>
              <div class="promo-demo-box">
                <div>
                  <span class="badge" style="background:rgba(239,227,200,0.18);color:#efe3c8;border-color:rgba(239,227,200,0.35);margin-bottom:6px">${esc(c.badge)}</span>
                  <strong>${esc(c.title)}</strong>
                  <p>${esc(c.desc)}</p>
                </div>
                <button type="button" class="btn btn-primary btn-sm" id="btn-try-promo" style="width:100%">Gunakan Contoh Ini</button>
              </div>
            </div>
          </div>`}
      </section>`;
  }

  function swapCartoonScene() {
    const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
    const scenes = c.scenes;
    const sc = scenes[state.cartoonScene] || scenes[0];
    preloadNextPromoScene(scenes, state.cartoonScene);
    const activeStep = SCENE_TO_STEP[state.cartoonScene] ?? 0;

    const player = document.getElementById('cartoon-player');
    if (player) player.classList.toggle('is-paused', !state.cartoonPlaying);
    const vp = document.getElementById('cartoon-viewport');
    const sub = document.getElementById('cartoon-subtitle');
    const barsEl = document.getElementById('cartoon-bars');
    const fill = document.getElementById('promo-progress-fill');
    if (vp) vp.innerHTML = sc.html || sc.svg;
    if (sub) sub.textContent = sc.subtitle;
    if (fill) fill.style.width = `${Math.round(((activeStep + 1) / PROMO_FLOW_LABELS.length) * 100)}%`;
    document.querySelectorAll('[data-promo-node]').forEach((el) => {
      const i = Number(el.getAttribute('data-promo-node'));
      el.classList.toggle('done', i < activeStep);
      el.classList.toggle('now', i === activeStep);
      const circle = el.querySelector('span');
      if (circle) circle.innerHTML = i < activeStep ? CHECK_ICON_SVG : String(i + 1);
    });
    if (barsEl) {
      barsEl.innerHTML = scenes.map((_, i) => {
        const cls = i < state.cartoonScene ? 'done' : i === state.cartoonScene && state.cartoonPlaying ? 'active' : '';
        return `<button type="button" class="cartoon-bar ${cls}" data-ct-scene="${i}" aria-label="Adegan ${i + 1}"><span></span></button>`;
      }).join('');
      barsEl.querySelectorAll('[data-ct-scene]').forEach((b) => b.addEventListener('click', () => {
        state.cartoonScene = Number(b.getAttribute('data-ct-scene')) || 0;
        swapCartoonScene();
      }));
    }
    document.querySelectorAll('.cartoon-chapters [data-ct-scene]').forEach((b) => {
      const active = Number(b.getAttribute('data-ct-scene')) === state.cartoonScene;
      b.style.background = active ? 'var(--plum-800)' : '';
      b.style.color = active ? '#faf5e8' : '';
      b.style.borderColor = active ? 'var(--plum-800)' : '';
    });
  }

  let promoTimer = null;
  function ensurePromoLoop() {
    if (promoTimer) return;
    promoTimer = setInterval(() => {
      if (state.view !== 'dashboard' || state.promoCollapsed || !state.cartoonPlaying || window.UlinA11y?.isReducedMotion?.()) return;
      const c = PROMO_CASES[state.promoIndex] || PROMO_CASES[0];
      state.cartoonScene = (state.cartoonScene + 1) % c.scenes.length;
      swapCartoonScene();
    }, 3600);
  }

  /* ---------- WORKSPACE VIEWS ---------- */
  function renderGovernanceCard(item) {
    if (!item) return '';
    return `
      <div class="card">
        <h3 class="card-title" style="font-family:var(--font-serif)">Tata Kelola Instansi</h3>
        <div class="ulin-gov-box">
          <div><strong>Instansi penanggung jawab utama</strong>${esc(item.leadAgency || 'BPBD Kota Samarinda')} (1 utama)</div>
          <div><strong>Koordinasi pendukung</strong>${esc((item.supportingAgencies || []).join(' · ') || 'Belum ada instansi pendukung')}</div>
        </div>
      </div>`;
  }

  function renderDashboard() {
    const total = state.requests.length;
    const inProgress = state.requests.filter((r) => ['DITUGASKAN', 'VERIFIKASI_BUKTI'].includes(r.status)).length;
    const waitingApproval = state.requests.filter((r) => ['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'].includes(r.status)).length;
    const done = state.requests.filter((r) => r.status === 'SELESAI').length;
    const focus = getFocusTicket();
    const meta = focus ? (STATUS_META[focus.status] || { step: 0, label: focus.status }) : null;

    const approvalSteps = focus ? [
      { title: 'Diajukan', sub: '1 instansi penanggung jawab utama ditetapkan', done: meta.step >= 0 && focus.status !== 'PERLU_REVISI', now: focus.status === 'DIAJUKAN' },
      { title: 'Diverifikasi', sub: 'Koordinasi instansi pendukung dicatat', done: meta.step >= 2, now: focus.status === 'PERSETUJUAN_INSTANSI' },
      { title: 'Keputusan pimpinan', sub: focus.status === 'KEPUTUSAN_KOORDINATOR' ? 'Menunggu keputusan pimpinan' : (meta.step > 2 ? 'Keputusan tercatat' : 'Antre persetujuan tingkat 1'), done: meta.step >= 3, now: focus.status === 'KEPUTUSAN_KOORDINATOR' },
      { title: 'Tindak lanjut', sub: 'PJ utama & pendukung unggah bukti', done: meta.step >= 5, now: ['DITUGASKAN', 'VERIFIKASI_BUKTI'].includes(focus.status) },
    ] : [];

    let quickAction = focus ? `<button type="button" class="btn btn-secondary btn-sm" style="width:100%" data-open-ticket="${esc(focus.id)}">Lihat detail ${esc(focus.id)}</button>` : '';
    if (focus && state.role === 'verifikator' && focus.status === 'DIAJUKAN') {
      quickAction = `<button type="button" class="btn btn-primary" style="width:100%" data-quick-trans="VERIFY_COMPLETENESS" data-ticket-id="${esc(focus.id)}">Verifikasi Kelengkapan</button>`;
    } else if (focus && state.role === 'admin_instansi' && focus.status === 'PERSETUJUAN_INSTANSI') {
      quickAction = `<button type="button" class="btn btn-primary" style="width:100%" data-quick-trans="APPROVE_INSTANSI" data-ticket-id="${esc(focus.id)}">Setujui Kesiapan (Tk. 1)</button>`;
    } else if (focus && (state.role === 'koordinator' || state.role === 'admin_ulin') && focus.status === 'KEPUTUSAN_KOORDINATOR') {
      quickAction = `
        <button type="button" class="btn btn-primary" style="width:100%" data-quick-trans="APPROVE_KOORDINATOR" data-ticket-id="${esc(focus.id)}">Setujui</button>
        <button type="button" class="btn btn-secondary" style="width:100%" data-open-ticket="${esc(focus.id)}">Minta revisi</button>
        <button type="button" class="btn btn-ghost btn-sm" style="width:100%" data-open-ticket="${esc(focus.id)}">Tolak</button>`;
    }

    return `
      <div class="kpi-4">
        <div class="kpi-box"><strong>${total}</strong><span>Total<br>pengajuan</span></div>
        <div class="kpi-box kpi-warn"><strong>${inProgress}</strong><span>Dalam<br>proses</span></div>
        <div class="kpi-box kpi-accent"><strong>${waitingApproval}</strong><span>Menunggu<br>persetujuan</span></div>
        <div class="kpi-box"><strong>${done}</strong><span>Sudah<br>selesai</span></div>
      </div>
      <div class="split-2col">
        <div style="display:grid;gap:14px">
          ${renderPromoPanel()}
          <div class="card map-card">
            <div class="map-head">
              <h2 class="card-title" style="margin:0;font-family:var(--font-serif)">Peta Respons Samarinda</h2>
              <button type="button" class="btn btn-secondary btn-sm" data-go="map">Buka Peta Penuh</button>
            </div>
            ${renderMapSvg()}
          </div>
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Antrean prioritas</h2>
            ${focus ? `
              <button type="button" class="ulin-priority-bar" data-open-ticket="${esc(focus.id)}">
                <div>
                  <strong>${esc(focus.title)}</strong>
                  <small>${esc(focus.district)} · PJ Utama: ${esc(focus.leadAgency || 'BPBD Kota Samarinda')}${focus.supportingAgencies?.length ? ` · Pendukung: ${esc(focus.supportingAgencies.join(', '))}` : ''}</small>
                </div>
                <span class="badge ${esc(focus.urgency?.badge || 'badge-danger')}">${esc(focus.urgency?.label || 'Kritis')}, ${esc(focus.sla?.label || '')}</span>
              </button>` : '<div class="empty-state">Tidak ada tiket aktif.</div>'}
          </div>
        </div>
        <aside class="card ulin-approval-card">
          ${focus ? `
            <div><span class="ulin-meta-chip">Alur persetujuan · ${esc(focus.id)}</span></div>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:1.35rem;line-height:1.2">${esc(focus.title)}</h2>
            <div class="ulin-meta-chip">PJ Utama: ${esc(focus.leadAgency || 'BPBD Kota Samarinda')}${focus.supportingAgencies?.length ? ` · Pendukung: ${esc(focus.supportingAgencies.join(', '))}` : ''}</div>
            <ul class="ulin-step-list">
              ${approvalSteps.map((s) => `<li><span class="ulin-step-dot ${s.done ? 'done' : s.now ? 'now' : ''}"></span><div><strong>${esc(s.title)}</strong><small>${esc(s.sub)}</small></div></li>`).join('')}
            </ul>
            <div style="display:grid;gap:8px;margin-top:4px">${quickAction}</div>
          ` : '<div class="empty-state">Belum ada permohonan untuk ditinjau.</div>'}
        </aside>
      </div>`;
  }

  function renderMap() {
    const list = state.selectedDistrict === 'ALL' ? state.requests : state.requests.filter((r) => r.district === state.selectedDistrict);
    return `
      <div class="split-2col">
        <div class="card map-card">
          <div class="map-head">
            <h2 class="card-title" style="margin:0;font-family:var(--font-serif)">Peta Respons Samarinda (6 Wilayah)</h2>
            ${state.selectedDistrict !== 'ALL' ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-map-reset">Semua Wilayah</button>' : '<span class="badge badge-brand">Klik Pin Wilayah</span>'}
          </div>
          ${renderMapSvg()}
          <div class="map-legend">
            <span><i class="dot" style="background:#6e421b"></i>Kritis</span>
            <span><i class="dot" style="background:#d9c7a3"></i>Aktif</span>
            <span><i class="dot" style="background:#785942"></i>Aman</span>
          </div>
        </div>
        <aside class="card">
          <h2 class="card-title" style="font-family:var(--font-serif)">${state.selectedDistrict === 'ALL' ? 'Semua Tiket' : esc(state.selectedDistrict)} (${list.length})</h2>
          <div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada tiket di wilayah ini.</div>'}</div>
        </aside>
      </div>`;
  }

  function renderSubmit() {
    const s = state.submit;
    const prev = calcUrgency(s.category, s.affectedCount, s.vulnerableGroups, s.severity);
    const defaultDue = new Date(Date.now() + prev.slaHours * 3600000).toISOString().slice(0, 16);
    return `
      <div class="split-2col">
        <form id="submit-form" class="card">
          <h2 class="card-title" style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:4px">Permohonan darurat</h2>
          <p style="margin:0 0 14px;font-size:11.5px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em">Semua kolom bertanda wajib harus diisi</p>
          <div class="form-group">
            <label class="form-label">Kategori Layanan</label>
            <div class="cat-picker">${CATEGORIES.map((c) => `<button type="button" class="seg-btn ${s.category === c.id ? 'active' : ''}" data-set-cat="${c.id}">${esc(c.short)}</button>`).join('')}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="f-title">Judul permohonan *</label>
            <div class="mic-field">
              <input id="f-title" class="input" required minlength="6" placeholder="Masukkan judul permohonan">
              <button type="button" class="mic-btn" data-mic-target="f-title" aria-label="Dikte suara untuk judul permohonan" aria-pressed="false" title="Input suara Bahasa Indonesia (id-ID)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                <span class="mic-label">Dikte</span>
              </button>
            </div>
            <span class="mic-status" data-mic-status="f-title" hidden></span>
          </div>
          <div class="form-group"><label class="form-label" for="f-lead">Instansi penanggung jawab utama (1) *</label><select id="f-lead" class="select" required>${AGENCIES.map((a) => `<option value="${esc(a)}" ${s.leadAgency === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-support">Instansi pendukung (koordinasi)</label><input id="f-support" class="input" value="${esc(s.supportingAgencies)}" placeholder="Mis. Dinkes Samarinda, Dishub Samarinda"></div>
            <div class="form-group"><label class="form-label" for="f-district">Lokasi di Samarinda *</label><select id="f-district" class="select">${DISTRICTS.map((d) => `<option value="${esc(d.name)}" ${s.district === d.name ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label">Prioritas</label><div class="sev-row">${SEVERITIES.map((sv) => `<button type="button" class="seg-btn ${s.severity === sv.id ? 'active' : ''}" data-set-sev="${sv.id}">${esc(sv.label)}</button>`).join('')}</div></div>
            <div class="form-group"><label class="form-label" for="f-due">Batas pemenuhan</label><input id="f-due" type="datetime-local" class="input" value="${defaultDue}"></div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-name">Nama pemohon *</label><input id="f-name" class="input" required minlength="3" value="${esc(state.user?.name || roleObj(state.role).demoName)}"></div>
            <div class="form-group"><label class="form-label" for="f-unit">Unit pemohon</label><input id="f-unit" class="input" placeholder="Mis. Unit Sarana dan Prasarana"></div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-disaster">Jenis Kejadian</label><select id="f-disaster" class="select">${DISASTERS.map((d) => `<option value="${esc(d)}" ${s.disasterType === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label" for="f-count">Jiwa Terdampak: <strong id="f-count-val">${s.affectedCount}</strong></label><input id="f-count" type="range" min="1" max="150" value="${s.affectedCount}" style="width:100%;accent-color:var(--terra-500)"></div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label class="form-label" for="f-resource">Logistik posko (opsional)</label><select id="f-resource" class="select"><option value="">Hanya layanan</option>${state.resources.map((r) => `<option value="${esc(r.id)}">${esc(r.name)} (${r.stock})</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label" for="f-qty">Jumlah</label><input id="f-qty" type="number" min="1" max="500" value="4" class="input"></div>
          </div>
          <div class="form-group"><label class="form-label">Kelompok Rentan</label><div class="vuln-grid">${VULNERABLE.map((v) => `<label class="vuln-chip"><input type="checkbox" data-vuln="${v.id}" ${s.vulnerableGroups.includes(v.id) ? 'checked' : ''}>${esc(v.label)}</label>`).join('')}</div></div>
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="f-desc" style="margin-bottom:0">Rincian kebutuhan &amp; catatan koordinasi *</label>
              <button type="button" class="mic-btn mic-btn-sm" data-mic-target="f-desc" aria-label="Dikte suara untuk rincian kebutuhan" aria-pressed="false" title="Input suara Bahasa Indonesia (id-ID)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                <span class="mic-label">Dikte</span>
              </button>
            </div>
            <textarea id="f-desc" class="textarea" required minlength="12" placeholder="Jelaskan kebutuhan, jumlah, dan catatan koordinasi antarinstansi di lapangan."></textarea>
            <span class="mic-status" data-mic-status="f-desc" hidden></span>
          </div>
          <button type="submit" id="btn-submit-request" class="btn btn-primary btn-lg" disabled>Kirim Permohonan</button>
        </form>
        <aside style="display:grid;gap:14px">
          <div class="card">
            <div class="ulin-state-kicker" style="margin-bottom:6px">Alur Penanganan</div>
            <h2 style="margin:0 0 8px;font-family:var(--font-serif);font-size:1.35rem;line-height:1.2">1 Penanggung Jawab, Koordinasi Tercatat</h2>
            <p style="margin:0 0 14px;font-size:13px;color:var(--text-secondary);line-height:1.55">Setiap permohonan menetapkan 1 instansi penanggung jawab utama sebagai pemilik keputusan. Koordinasi instansi pendukung dicatat dalam satu riwayat bersama verifikator, pimpinan, dan bukti tindak lanjut.</p>
            <button type="button" class="btn btn-secondary" style="width:100%" data-go="tracking">Lacak permohonan</button>
          </div>
          <div class="card" aria-live="polite">
            <h2 class="card-title" style="font-family:var(--font-serif)">Skoring Urgensi Otomatis</h2>
            <div style="display:flex;align-items:center;gap:14px" id="urgency-preview-box">${svgGauge(prev.score, prev.barColor, prev.label)}<div><span class="badge ${prev.badge}">${esc(prev.label)}</span><p style="margin:6px 0 0;font-size:13px">Target SLA: <strong>${prev.slaHours} jam</strong></p></div></div>
            <ul class="reason-list" id="urgency-reasons">${prev.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
        </aside>
      </div>`;
  }

  function validateSubmitForm() {
    const btn = document.getElementById('btn-submit-request');
    if (!btn) return;
    const title = (document.getElementById('f-title')?.value || '').trim();
    const name = (document.getElementById('f-name')?.value || '').trim();
    const lead = (document.getElementById('f-lead')?.value || '').trim();
    const desc = (document.getElementById('f-desc')?.value || '').trim();
    btn.disabled = !(title.length >= 6 && name.length >= 3 && lead.length >= 3 && desc.length >= 12);
  }

  function renderQueue() {
    const tabs = [
      { id: 'mine', label: `Perlu Tindakan (${state.requests.filter((r) => isActionRequired(r, state.role)).length})` },
      { id: 'ALL', label: `Semua (${state.requests.length})` },
      { id: 'DIAJUKAN', label: 'Verifikasi' },
      { id: 'PERSETUJUAN_INSTANSI', label: 'Admin Instansi' },
      { id: 'KEPUTUSAN_KOORDINATOR', label: 'Koordinator' },
      { id: 'PERLU_REVISI', label: 'Revisi' },
      { id: 'DITOLAK', label: 'Ditolak' },
    ];
    const list = state.requests.filter((r) => state.queueTab === 'mine' ? isActionRequired(r, state.role) : state.queueTab === 'ALL' ? true : r.status === state.queueTab);
    const focus = list.find((r) => r.id === state.focusTicketId) || list[0] || getFocusTicket();

    return `
      <div class="tab-row">${tabs.map((t) => `<button type="button" class="tab-btn ${state.queueTab === t.id ? 'active' : ''}" data-qtab="${t.id}">${esc(t.label)}</button>`).join('')}</div>
      <div class="split-2col">
        <div style="display:grid;gap:14px">
          ${focus ? `
            <div class="card">
              <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px">${esc(focus.id)} / ${esc(focus.unitName || 'Unit Pemohon')} / ${esc(focus.district)}</div>
              <h2 style="margin:0 0 6px;font-family:var(--font-serif);font-size:1.5rem">${esc(focus.title)}</h2>
              <p style="margin:0 0 14px;font-size:13.5px;color:var(--text-secondary)">${esc(focus.description)}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-primary btn-sm" data-open-ticket="${esc(focus.id)}">Tinjau &amp; Ambil Keputusan</button>
                <button type="button" class="btn btn-secondary btn-sm" data-go="tracking">Lihat pelacakan</button>
              </div>
            </div>` : ''}
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Daftar Persetujuan (${list.length})</h2>
            <div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Tidak ada permohonan pada filter ini.</div>'}</div>
          </div>
        </div>
        <aside style="display:grid;gap:14px">
          ${focus ? `
            <div class="card">
              <div class="ulin-state-kicker" style="margin-bottom:4px">${esc(focus.disasterType)}</div>
              <h3 class="card-title" style="font-family:var(--font-serif)">Ringkasan permohonan</h3>
              <div class="ulin-gov-box">
                <div><strong>Unit pemohon</strong>${esc(focus.unitName || focus.reporterName)}</div>
                <div><strong>Lokasi</strong>${esc(focus.district)}</div>
                <div><strong>Prioritas</strong>${esc(focus.urgency?.label || 'Sedang')} (Skor ${esc(focus.urgency?.score || 0)}/100)</div>
                <div><strong>Target operasional</strong>${esc(focus.dueAt ? fmtDateWita(focus.dueAt) : focus.sla?.label)}</div>
              </div>
            </div>` : ''}
          ${renderGovernanceCard(focus)}
        </aside>
      </div>`;
  }

  function renderExecution() {
    const list = state.requests.filter((r) => ['DITUGASKAN', 'VERIFIKASI_BUKTI', 'SELESAI'].includes(r.status));
    const focus = list.find((r) => r.id === state.focusTicketId) || list[0] || null;
    const canRestock = ['admin_instansi', 'koordinator', 'admin_ulin'].includes(state.role);
    return `
      <div class="split-2col">
        <div style="display:grid;gap:14px">
          ${focus ? `
            <div class="card">
              <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px">${esc(focus.id)} / ${esc(focus.unitName || 'Unit Pemohon')} / ${esc(focus.district)}</div>
              <h2 style="margin:0 0 6px;font-family:var(--font-serif);font-size:1.45rem">${esc(focus.title)}</h2>
              <p style="margin:0 0 12px;font-size:13.5px;color:var(--text-secondary)">${esc(focus.description)}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-primary btn-sm" data-open-ticket="${esc(focus.id)}">${focus.status === 'DITUGASKAN' ? 'Unggah bukti' : focus.status === 'VERIFIKASI_BUKTI' ? 'Verifikasi bukti' : 'Lihat bukti'}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-go="tracking">Lacak permohonan</button>
              </div>
              <div class="ulin-gate-banner">Gerbang Verifikasi: Bukti tindak lanjut wajib diverifikasi Verifikator sebelum laporan dapat ditutup.</div>
            </div>` : ''}
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Pelaksanaan di lapangan (${list.length})</h2>
            <div class="ticket-list">${list.map(renderTicketRow).join('') || '<div class="empty-state">Belum ada tiket pada tahap tindak lanjut.</div>'}</div>
          </div>
        </div>
        <aside style="display:grid;gap:14px">
          ${renderGovernanceCard(focus)}
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Stok Logistik Posko Samarinda</h2>
            <div class="inv-list">${state.resources.map((r) => {
              const pct = Math.min(100, Math.round((r.stock / Math.max(1, r.capacity)) * 100));
              const low = pct <= 30;
              return `<div class="inv-item"><div class="inv-head"><strong>${esc(r.name)}</strong><span class="badge ${low ? 'badge-danger' : 'badge-success'}">${low ? 'Menipis' : 'Aman'}</span></div><small>${esc(r.stock)} / ${esc(r.capacity)} ${esc(r.unit)} (${pct}%) · ${esc(r.location)}</small><div class="inv-bar ${low ? 'low' : ''}"><span style="width:${pct}%"></span></div>${canRestock ? `<form class="inv-restock" data-restock-form="${esc(r.id)}"><input type="number" name="addStock" min="1" max="1000" value="10" class="input" style="max-width:90px"><button type="submit" class="btn btn-primary btn-sm">+ Stok</button></form>` : ''}</div>`;
            }).join('')}</div>
          </div>
        </aside>
      </div>`;
  }

  function renderTracking() {
    const active = state.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK');
    const done = state.requests.filter((r) => r.status === 'SELESAI').length;
    const rejected = state.requests.filter((r) => r.status === 'DITOLAK').length;
    const q = state.trackQuery.trim().toLowerCase();
    const filtered = state.requests.filter((r) => {
      if (state.trackStatus !== 'ALL' && r.status !== state.trackStatus) return false;
      if (state.trackUrgency !== 'ALL' && r.urgency?.level !== state.trackUrgency) return false;
      return !q || `${r.id} ${r.title} ${r.district} ${r.leadAgency || ''}`.toLowerCase().includes(q);
    });
    const focus = filtered[0] || getFocusTicket();
    const stepIdx = focus ? (STATUS_META[focus.status]?.step ?? 0) : 0;
    const lastLog = focus?.auditTrail?.length ? focus.auditTrail[focus.auditTrail.length - 1] : null;

    return `
      <div class="split-2col">
        <div style="display:grid;gap:14px">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
              <h2 class="card-title" style="margin:0;font-family:var(--font-serif)">Cari permohonan</h2>
              <a class="btn btn-secondary btn-sm" data-export-csv="requests" href="/api/export/requests.csv?role=${encodeURIComponent(state.role)}" download style="text-decoration:none;display:inline-flex;align-items:center;gap:6px">${DOWNLOAD_ICON_SVG}<span>Export CSV</span></a>
            </div>
            <div class="filter-bar" style="margin-bottom:12px">
              <input id="tr-q" class="input" type="search" placeholder="Cari ULIN-0151, judul, lokasi..." value="${esc(state.trackQuery)}">
              <select id="tr-status" class="select"><option value="ALL">Semua Status</option>${Object.entries(STATUS_META).map(([k, m]) => `<option value="${k}" ${state.trackStatus === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
              <select id="tr-urgency" class="select"><option value="ALL">Semua Urgensi</option><option value="KRITIS" ${state.trackUrgency === 'KRITIS' ? 'selected' : ''}>Kritis</option><option value="TINGGI" ${state.trackUrgency === 'TINGGI' ? 'selected' : ''}>Tinggi</option><option value="SEDANG" ${state.trackUrgency === 'SEDANG' ? 'selected' : ''}>Sedang</option></select>
            </div>
            <div class="ticket-list">${filtered.map(renderTicketRow).join('') || '<div class="empty-state">Belum ada permohonan yang sesuai filter.</div>'}</div>
            <div class="ulin-state-grid">
              <div class="ulin-state-box">
                <div class="ulin-state-kicker">Empty State · Belum ada permohonan cocok</div>
                <strong style="font-size:13.5px">Belum ada permohonan yang sesuai filter</strong>
                <small style="color:var(--text-secondary)">Ubah kata kunci pencarian atau buat pengajuan baru.</small>
                <div><button type="button" class="btn btn-primary btn-sm" data-go="submit">Buat Pengajuan Baru</button></div>
              </div>
              <div class="ulin-state-box">
                <div class="ulin-state-kicker">Skeleton Loading · Memuat data pelacakan</div>
                <div class="skeleton" style="height:14px;width:72%"></div>
                <div class="skeleton" style="height:14px;width:92%"></div>
                <div class="skeleton" style="height:26px;width:100%"></div>
                <small style="color:var(--text-muted)">Memuat status dan riwayat 6 peran...</small>
              </div>
            </div>
          </div>
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Ringkasan Layanan</h2>
            ${svgDonut([{ label: 'Diproses', value: active.length, color: '#6e421b' }, { label: 'Selesai', value: done, color: '#295939' }, { label: 'Ditolak', value: rejected, color: '#9f2d20' }], 'tiket')}
          </div>
        </div>
        <aside style="display:grid;gap:14px">
          ${focus ? `
            <div class="card">
              <h2 class="card-title" style="font-family:var(--font-serif);font-size:1.3rem">Progres ${esc(focus.id)}</h2>
              <ul class="ulin-step-list">
                ${PROGRESS_STEPS.map((st, i) => `<li><span class="ulin-step-dot ${i < stepIdx ? 'done' : i === stepIdx ? 'now' : ''}"></span><div><strong>${esc(st.label)}</strong><small>${esc(st.sub)}</small></div></li>`).join('')}
              </ul>
              <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle)">
                <strong style="display:block;font-size:12px;margin-bottom:4px">Catatan terakhir</strong>
                <small style="color:var(--text-secondary)">${esc(lastLog ? `${lastLog.action} · ${lastLog.note}` : 'Belum ada catatan keputusan akhir.')}</small>
              </div>
            </div>` : ''}
          ${renderGovernanceCard(focus)}
        </aside>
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
    const priv = state.role === 'warga';
    return `
      ${priv ? '<div class="peach-callout"><strong>Privasi Terjaga:</strong> Nama aktor perorangan disamarkan otomatis pada tampilan warga.</div>' : ''}
      <div class="card">
        <div class="filter-bar" style="margin-bottom:12px">
          <input id="au-q" class="input" type="search" placeholder="Pencarian riwayat: ULIN-0151..." value="${esc(state.auditQuery)}">
          <select id="au-status" class="select"><option value="ALL">Filter keputusan &amp; bukti</option>${Object.entries(STATUS_META).map(([k, m]) => `<option value="${k}" ${state.auditStatus === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="au-clear">Reset Filter</button>
            <a class="btn btn-primary btn-sm" data-export-csv="audit" href="/api/export/audit.csv?role=${encodeURIComponent(state.role)}" download style="text-decoration:none;display:inline-flex;align-items:center;gap:6px">${DOWNLOAD_ICON_SVG}<span>Export CSV</span></a>
          </div>
        </div>
        <h2 class="card-title" style="font-family:var(--font-serif)">Riwayat perubahan</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Waktu · WITA</th><th>Referensi</th><th>Aktivitas</th><th>Petugas</th><th>Catatan</th></tr></thead>
            <tbody>${rows.map((r) => `<tr data-open-ticket="${esc(r.ticketId)}"><td>${esc(fmtTimeWita(r.log.timestamp))}</td><td><strong style="font-family:var(--font-mono);color:var(--terra-500)">${esc(r.ticketId)}</strong></td><td><strong>${esc(r.log.action)}</strong></td><td>${esc(priv ? maskName(r.log.actorName) : r.log.actorName)}<br><small style="color:var(--text-muted)">${esc(r.log.actorRole)}</small></td><td>${esc(r.log.note)}</td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:20px">Belum ada data.</td></tr>'}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderNotificationsView() {
    const groups = buildRoleNotifications();
    return `
      <div class="notif-grid-6">
        ${groups.map((g) => `
          <section class="notif-role-card">
            <h3>${esc(g.title)} <span class="badge badge-brand">${g.count} baru</span></h3>
            ${g.items.map((it) => `
              <button type="button" class="notif-entry" data-open-ticket="${esc(it.ticketId)}">
                <strong>${esc(it.title)}</strong>
                <small>${esc(it.sub)}</small>
              </button>`).join('')}
          </section>`).join('')}
      </div>`;
  }

  function renderSettings() {
    const canAdmin = ['admin_ulin', 'koordinator'].includes(state.role);
    const tabs = `
      <div class="tab-row">
        <button type="button" class="tab-btn ${state.settingsTab === 'general' ? 'active' : ''}" data-stab="general">Pengaturan Umum</button>
        <button type="button" class="tab-btn ${state.settingsTab === 'admin' ? 'active' : ''}" data-stab="admin">Admin ULIN Panel</button>
      </div>`;

    if (state.settingsTab === 'admin') {
      if (!canAdmin) {
        return `${tabs}<div class="card"><h2 class="card-title">Akses Terbatas</h2><p style="font-size:13.5px;color:var(--text-secondary)">Admin ULIN Panel hanya dapat diakses oleh peran <strong>Admin ULIN</strong> atau <strong>Koordinator</strong>.</p><button type="button" class="btn btn-primary btn-sm" id="btn-switch-admin">Masuk sebagai Admin ULIN Demo</button></div>`;
      }
      const ov = state.adminOverview;
      return `
        ${tabs}
        ${state.adminError ? `<div class="peach-callout">${esc(state.adminError)}</div>` : ''}
        <div class="kpi-4">
          <div class="kpi-box"><strong>${ov ? ov.usersTotal : '-'}</strong><span>Total<br>pengguna</span></div>
          <div class="kpi-box kpi-warn"><strong>${ov ? ov.ticketsActive : '-'}</strong><span>Tiket<br>aktif</span></div>
          <div class="kpi-box kpi-accent"><strong>${ov ? ov.ticketsOverdue : '-'}</strong><span>Lewat<br>SLA</span></div>
          <div class="kpi-box"><strong>${ov ? esc(ov.chatbotMode) : '-'}</strong><span>Mode<br>Asisten</span></div>
        </div>
        <div class="split-2col">
          <div class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Manajemen Pengguna 6 Peran (${state.adminUsers.length})</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Nama</th><th>Username / Email</th><th>Peran</th><th>Aksi</th></tr></thead>
                <tbody>${state.adminUsers.map((u) => `
                  <tr>
                    <td><strong>${esc(u.name)}</strong>${u.provider ? `<br><span class="badge badge-brand">${esc(u.provider)}</span>` : ''}</td>
                    <td><code>@${esc(u.username || '-')}</code><br><small style="color:var(--text-muted)">${esc(u.email)}</small></td>
                    <td><select class="select" data-user-role="${u.id}" style="min-width:145px">${ROLES.map((r) => `<option value="${r.id}" ${u.role === r.id ? 'selected' : ''}>${esc(r.short)}</option>`).join('')}</select></td>
                    <td><button type="button" class="btn btn-danger btn-sm" data-del-user="${u.id}">Hapus</button></td>
                  </tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
          <aside class="card">
            <h2 class="card-title" style="font-family:var(--font-serif)">Tambah Pengguna Baru</h2>
            <form id="admin-add-user">
              <div class="form-group"><label class="form-label" for="adm-name">Nama</label><input id="adm-name" class="input" required minlength="3"></div>
              <div class="form-group"><label class="form-label" for="adm-user">Username</label><input id="adm-user" class="input" required minlength="3"></div>
              <div class="form-group"><label class="form-label" for="adm-email">Email</label><input id="adm-email" type="email" class="input" required></div>
              <div class="form-group"><label class="form-label" for="adm-role">Peran</label><select id="adm-role" class="select">${ROLES.map((r) => `<option value="${r.id}">${esc(r.short)}</option>`).join('')}</select></div>
              <div class="form-group"><label class="form-label" for="adm-pw">Kata Sandi</label><input id="adm-pw" type="password" class="input" required minlength="6"></div>
              <button type="submit" class="btn btn-primary" style="width:100%">+ Tambah Pengguna</button>
            </form>
          </aside>
        </div>
        <div class="card admin-sari-panel" id="admin-sari-controls">
          <h2 class="card-title" style="font-family:var(--font-serif)">Kontrol &amp; Uji Rig Asisten Sari (Khusus Admin)</h2>
          <p class="admin-sari-meta">Pemicu manual ekspresi dan gestur lengan 16 tulang disembunyikan dari chatbox warga agar tampilan tetap bersih. Gunakan panel khusus Admin ini untuk menguji animasi tangan, ekspresi wajah, dan sinkronisasi bibir Sari.</p>
          <div class="av-expr-bar" role="group" aria-label="Kontrol uji ekspresi dan gestur Sari">
            <button type="button" class="av-expr-btn" data-sari-expr="idle" aria-pressed="false">Siaga</button>
            <button type="button" class="av-expr-btn" data-sari-expr="wave" aria-pressed="false">Senang</button>
            <button type="button" class="av-expr-btn" data-sari-expr="shy" aria-pressed="false">Malu</button>
            <button type="button" class="av-expr-btn" data-sari-expr="angry" aria-pressed="false">Marah</button>
            <button type="button" class="av-expr-btn" data-sari-expr="sad" aria-pressed="false">Sedih</button>
            <button type="button" class="av-expr-btn" data-sari-expr="thinking" aria-pressed="false">Berpikir</button>
            <button type="button" class="av-expr-btn" data-sari-expr="alert" aria-pressed="false">Waspada</button>
          </div>
          <div class="form-group" style="max-width:340px;margin:12px 0 8px">
            <label class="form-label" for="admin-sari-voice-preset">Karakter Suara AI Sari (/api/tts)</label>
            <select id="admin-sari-voice-preset" class="select">
              <option value="ono_anna">Sari — Karakter Anime (Ono_anna · Qwen3-TTS)</option>
              <option value="teto_vibe">Sari — Vibe Anime / Teto (Remaja)</option>
              <option value="remaja_ceria">Sari — Remaja Ceria Kampus</option>
              <option value="tegas">Sari — Tenang &amp; Tegas (Waspada)</option>
              <option value="aksesibilitas">Sari — Mode Aksesibilitas (Pelan)</option>
            </select>
            <span id="admin-sari-tts-status" class="admin-sari-meta" style="display:block;margin-top:6px">Memeriksa status mesin suara...</span>
          </div>
          <div class="admin-sari-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-admin-sari-speak">Uji Suara &amp; Lip-Sync</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-admin-sari-open">Buka / Tutup Panel Sari</button>
          </div>
        </div>`;
    }

    return `
      ${tabs}
      <div class="split-2col">
        <div class="card">
          <h2 class="card-title" style="font-family:var(--font-serif)">Akun Aktif</h2>
          <p style="margin:0 0 10px;font-size:13.5px"><strong>${esc(state.user?.name || roleObj(state.role).demoName)}</strong><br><small style="color:var(--text-muted)">${esc(state.user?.email || roleObj(state.role).demoEmail)} · Peran: ${esc(roleObj(state.role).label)}</small></p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" data-go="auth">Ganti Akun / Login</button>
            <button type="button" class="btn btn-secondary btn-sm" data-go="register">Daftar Akun Baru</button>
          </div>
        </div>
        <div class="card">
          <h2 class="card-title" style="font-family:var(--font-serif)">Tampilan &amp; Demo</h2>
          <div style="display:grid;gap:9px">
            <button type="button" class="btn btn-primary btn-sm" id="set-a11y-btn">Buka Mode Disabilitas / Aksesibilitas (Alt+A)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="set-guide-btn">Putar Ulang Panduan Pemula</button>
            <button type="button" class="btn btn-secondary btn-sm" id="set-theme-btn">Ganti ke Mode ${state.theme === 'dark' ? 'Terang' : 'Gelap'}</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">Reset Data Demo ULIN</button>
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
      else if (state.view === 'notifications') box.innerHTML = renderNotificationsView();
      else if (state.view === 'settings') box.innerHTML = renderSettings();
    }
    bindViewEvents();
    window.UlinA11y?.bindDictation?.(document.getElementById('workspace-content'));
  }

  function openTicket(id) {
    state.selectedTicketId = id; state.focusTicketId = id; state.pendingEvidenceUrl = '';
    const item = state.requests.find((r) => r.id === id);
    if (!item) return;
    document.getElementById('drawer-code').textContent = item.id;
    document.getElementById('drawer-title').textContent = item.title;
    const meta = STATUS_META[item.status] || { label: item.status, badge: 'badge-neutral' };
    const mask = state.role === 'warga';
    const rName = item.privacyMasked || !mask ? item.reporterName : maskName(item.reporterName);
    const rPhone = item.privacyMasked || !mask ? item.reporterPhone : maskPhone(item.reporterPhone);

    let actionHtml = '<p style="margin:0;font-size:13px;color:var(--text-muted)">Tidak ada aksi transisi untuk peran ini pada status saat ini.</p>';
    if (state.role === 'verifikator' && item.status === 'DIAJUKAN') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan verifikasi kelengkapan / alasan revisi atau tolak (min. 8 karakter)"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-trans="VERIFY_COMPLETENESS">Verifikasi ke Admin Instansi</button><button type="button" class="btn btn-warning btn-sm" data-trans="REQUEST_REVISION">Minta Revisi</button><button type="button" class="btn btn-danger btn-sm" data-trans="REJECT">Tolak</button></div>`;
    } else if (state.role === 'admin_instansi' && item.status === 'PERSETUJUAN_INSTANSI') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan kesiapan sumber daya / alasan revisi"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-trans="APPROVE_INSTANSI">Setujui Kesiapan (Tk. 1)</button><button type="button" class="btn btn-warning btn-sm" data-trans="REQUEST_REVISION">Minta Revisi</button><button type="button" class="btn btn-danger btn-sm" data-trans="REJECT">Tolak</button></div>`;
    } else if (['koordinator', 'admin_ulin'].includes(state.role) && item.status === 'KEPUTUSAN_KOORDINATOR') {
      actionHtml = `<select id="act-team" class="select" style="margin-bottom:8px">${TEAMS.map((t) => `<option>${esc(t)}</option>`).join('')}</select><textarea id="act-note" class="textarea" placeholder="Catatan keputusan akhir wajib untuk revisi atau penolakan"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-trans="APPROVE_KOORDINATOR">Setujui &amp; Tugaskan</button><button type="button" class="btn btn-warning btn-sm" data-trans="REQUEST_REVISION">Minta Revisi</button><button type="button" class="btn btn-danger btn-sm" data-trans="REJECT">Tolak</button></div>`;
    } else if (state.role === 'warga' && item.status === 'PERLU_REVISI') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan perbaikan data"></textarea><button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-trans="RESUBMIT">Kirim Ulang</button>`;
    } else if (state.role === 'petugas' && item.status === 'DITUGASKAN') {
      actionHtml = `<input id="act-file" type="file" accept=".pdf,image/*" class="input" style="margin-bottom:8px"><div style="display:flex;gap:6px;margin-bottom:8px"><button type="button" class="chip-btn" data-sample-img="images/evidence-aid.jpg">Foto Bantuan</button><button type="button" class="chip-btn" data-sample-img="images/evidence-road.jpg">Foto Jalan</button></div><div id="act-img-preview"></div><textarea id="act-note" class="textarea" placeholder="Keterangan hasil pelaksanaan (min. 8 karakter)"></textarea><button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-trans="SUBMIT_EVIDENCE">Unggah Bukti</button><div class="ulin-gate-banner">Bukti akan dikirim ke Verifikator sebelum laporan dapat ditutup.</div>`;
    } else if (['verifikator', 'admin_ulin'].includes(state.role) && item.status === 'VERIFIKASI_BUKTI') {
      actionHtml = `<textarea id="act-note" class="textarea" placeholder="Catatan verifikasi bukti / alasan pengembalian"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn btn-success btn-sm" data-trans="VERIFY_EVIDENCE">Verifikasi &amp; Tutup Tiket</button><button type="button" class="btn btn-warning btn-sm" data-trans="REOPEN">Kembalikan ke Petugas</button></div>`;
    }

    document.getElementById('drawer-body').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px"><span class="badge ${esc(meta.badge)}">${esc(meta.label)}</span><span class="badge ${esc(item.urgency?.badge || 'badge-info')}">${esc(item.urgency?.label)} (${esc(item.urgency?.score)}/100)</span></div>
      <div class="drawer-box"><div class="meta-grid"><div><strong>PJ Utama</strong>${esc(item.leadAgency || 'BPBD Kota Samarinda')}</div><div><strong>Pendukung</strong>${esc((item.supportingAgencies || []).join(', ') || '-')}</div><div><strong>Pelapor</strong>${esc(rName)}</div><div><strong>Kontak</strong>${esc(rPhone)}</div><div><strong>Lokasi</strong>${esc(item.district)}</div><div><strong>Target</strong>${esc(item.dueAt ? fmtDateWita(item.dueAt) : item.sla?.label)}</div></div><p style="margin:10px 0 0;font-size:13px">${esc(item.description)}</p></div>
      ${item.evidence?.imageUrl ? `<div class="drawer-box"><h3>Bukti Pelaksanaan</h3>${String(item.evidence.imageUrl).startsWith('data:application/pdf') ? `<p style="font-size:13px">Dokumen PDF terlampir.</p>` : `<img src="${esc(item.evidence.imageUrl)}" class="evidence-img" alt="Bukti pelaksanaan">`}<p style="margin:6px 0 0;font-size:13px">${esc(item.evidence.caption)}</p></div>` : ''}
      <div class="drawer-box"><h3>Tindakan (${esc(roleObj(state.role).short)})</h3>${actionHtml}</div>
      <div class="drawer-box"><h3>Jejak Audit</h3><ul class="timeline">${(item.auditTrail || []).map((a) => `<li><strong>${esc(a.action)}</strong> · ${esc(a.actorName)}<small>${esc(a.actorRole)} · ${esc(fmtDateWita(a.timestamp))}</small><div>${esc(a.note)}</div></li>`).join('')}</ul></div>`;
    document.getElementById('ticket-drawer').hidden = false;

    document.querySelectorAll('[data-sample-img]').forEach((b) => b.addEventListener('click', () => {
      state.pendingEvidenceUrl = b.getAttribute('data-sample-img');
      document.getElementById('act-img-preview').innerHTML = `<img src="${esc(state.pendingEvidenceUrl)}" class="evidence-img" style="margin-bottom:8px" alt="Pratinjau bukti">`;
    }));
    const fi = document.getElementById('act-file');
    if (fi) fi.addEventListener('change', (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        state.pendingEvidenceUrl = String(rd.result || '');
        document.getElementById('act-img-preview').innerHTML = f.type === 'application/pdf'
          ? `<div class="ulin-meta-chip" style="margin-bottom:8px">PDF terlampir: ${esc(f.name)}</div>`
          : `<img src="${esc(state.pendingEvidenceUrl)}" class="evidence-img" style="margin-bottom:8px" alt="Pratinjau bukti">`;
      };
      rd.readAsDataURL(f);
    });
    document.querySelectorAll('[data-trans]').forEach((b) => b.addEventListener('click', async () => {
      const action = b.getAttribute('data-trans');
      const note = document.getElementById('act-note')?.value || '';
      const payload = { action, roleId: state.role, note };
      if (action === 'APPROVE_KOORDINATOR') payload.assignedTeam = document.getElementById('act-team')?.value || TEAMS[0];
      if (action === 'SUBMIT_EVIDENCE') payload.evidence = { imageUrl: state.pendingEvidenceUrl, caption: note };
      try {
        await api(`/api/requests/${encodeURIComponent(id)}/transition`, { method: 'POST', body: JSON.stringify(payload) });
        toast('Transisi berhasil disimpan.', 'success');
        await loadAll(); openTicket(id);
      } catch (err) { toast(err.message, 'error'); }
    }));
  }

  function applySessionUser(user) {
    state.user = user;
    state.role = user.role || 'warga';
    savePref('ulin_user', JSON.stringify(user));
  }

  function bindViewEvents() {
    document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.getAttribute('data-go'))));
    document.querySelectorAll('[data-open-ticket]').forEach((b) => b.addEventListener('click', () => {
      openTicket(b.getAttribute('data-open-ticket'));
      if (state.tourActive && state.onboardingStep === 3) setTimeout(() => showTourStep(4), 350);
    }));
    document.querySelectorAll('[data-quick-trans]').forEach((b) => b.addEventListener('click', async () => {
      const action = b.getAttribute('data-quick-trans');
      const tid = b.getAttribute('data-ticket-id');
      try {
        await api(`/api/requests/${encodeURIComponent(tid)}/transition`, { method: 'POST', body: JSON.stringify({ action, roleId: state.role, note: 'Diproses melalui panel keputusan cepat Dashboard.' }) });
        toast(`Status ${tid} diperbarui.`, 'success');
        await loadAll();
      } catch (err) { toast(err.message, 'error'); }
    }));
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
      document.getElementById('login-pw').value = 'ulin2026';
      toast('Akun demo ULIN terisi. Klik Masuk untuk melanjutkan.', 'info');
    }));
    document.querySelectorAll('[data-social]').forEach((b) => b.addEventListener('click', async () => {
      const provider = b.getAttribute('data-social');
      try {
        const res = await api('/api/auth/social', { method: 'POST', body: JSON.stringify({ provider }) });
        applySessionUser(res.user);
        toast(`Masuk melalui ${provider === 'google' ? 'Google' : 'Facebook'} berhasil.`, 'success');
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
        toast(`Selamat datang, ${res.user.name}.`, 'success');
        state.view = res.user.role === 'admin_ulin' ? 'settings' : 'dashboard';
        if (res.user.role === 'admin_ulin') state.settingsTab = 'admin';
        await loadAll();
        maybeOpenOnboarding();
      } catch (err) { toast(err.message, 'error'); }
    });
    document.querySelectorAll('[data-export-csv]').forEach((a) => a.addEventListener('click', (e) => {
      if (localApiMode && window.UlinLocalApi) {
        e.preventDefault();
        window.UlinLocalApi.downloadCsv(a.getAttribute('data-export-csv'), state.role);
        toast('File CSV berhasil diunduh.', 'success');
      }
    }));
    const forgot = document.getElementById('btn-forgot-pw');
    if (forgot) forgot.addEventListener('click', () => toast('Pilih salah satu tombol peran demo di bawah untuk mengisi akun secara otomatis.', 'info'));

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
        toast(`Akun @${res.user.username} berhasil dibuat.`, 'success');
        state.view = res.user.role === 'admin_ulin' ? 'settings' : 'dashboard';
        if (res.user.role === 'admin_ulin') state.settingsTab = 'admin';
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

    // Cartoon / Promo Panel
    const ctPlay = document.getElementById('btn-ct-play');
    if (ctPlay) ctPlay.addEventListener('click', () => {
      state.cartoonPlaying = !state.cartoonPlaying;
      const player = document.getElementById('cartoon-player');
      if (player) player.classList.toggle('is-paused', !state.cartoonPlaying);
      const livePill = document.querySelector('#resili-promo-card .promo-live-pill');
      if (livePill) livePill.innerHTML = `<i class="promo-live-dot"></i> ${state.cartoonPlaying ? 'Sedang Diputar' : 'Dijeda'}`;
      ctPlay.innerHTML = state.cartoonPlaying
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Jeda</span>'
        : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg><span>Putar</span>';
      document.querySelectorAll('#cartoon-bars .cartoon-bar').forEach((b, i) => {
        b.classList.toggle('done', i < state.cartoonScene);
        if (i === state.cartoonScene && state.cartoonPlaying) b.classList.add('active');
      });
    });
    document.querySelectorAll('[data-ct-scene]').forEach((b) => b.addEventListener('click', () => {
      state.cartoonScene = Number(b.getAttribute('data-ct-scene')) || 0;
      swapCartoonScene();
    }));
    const promoToggle = document.getElementById('btn-promo-toggle');
    if (promoToggle) promoToggle.addEventListener('click', () => {
      state.promoCollapsed = !state.promoCollapsed;
      savePref('ulin_profile_collapsed', state.promoCollapsed ? '1' : '0');
      renderView();
    });
    document.querySelectorAll('[data-promo-idx]').forEach((b) => b.addEventListener('click', () => {
      state.promoIndex = Number(b.getAttribute('data-promo-idx')) || 0;
      state.cartoonScene = 0;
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
      state.submit.district = c.district;
      state.submit.leadAgency = c.leadAgency;
      state.submit.supportingAgencies = c.supportingAgencies;
      toast(`Contoh "${c.title}" telah dimuat.`, 'info');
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
    if (range) range.addEventListener('input', () => {
      state.submit.affectedCount = Number(range.value) || 1;
      document.getElementById('f-count-val').textContent = String(state.submit.affectedCount);
      const p = calcUrgency(state.submit.category, state.submit.affectedCount, state.submit.vulnerableGroups, state.submit.severity);
      document.getElementById('urgency-preview-box').innerHTML = `${svgGauge(p.score, p.barColor, p.label)}<div><span class="badge ${p.badge}">${esc(p.label)}</span><p style="margin:6px 0 0;font-size:13px">Target SLA: <strong>${p.slaHours} jam</strong></p></div>`;
      document.getElementById('urgency-reasons').innerHTML = p.reasons.map((x) => `<li>${esc(x)}</li>`).join('');
    });
    document.querySelectorAll('[data-vuln]').forEach((cb) => cb.addEventListener('change', () => {
      const id = cb.getAttribute('data-vuln');
      state.submit.vulnerableGroups = cb.checked ? [...new Set([...state.submit.vulnerableGroups, id])] : state.submit.vulnerableGroups.filter((x) => x !== id);
      renderView();
    }));
    ['f-title', 'f-name', 'f-lead', 'f-desc'].forEach((fid) => {
      const el = document.getElementById(fid);
      if (el) el.addEventListener(fid === 'f-lead' ? 'change' : 'input', validateSubmitForm);
    });
    validateSubmitForm();

    const submitForm = document.getElementById('submit-form');
    if (submitForm) submitForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const created = await api('/api/requests', { method: 'POST', body: JSON.stringify({
          title: document.getElementById('f-title').value,
          category: state.submit.category,
          disasterType: document.getElementById('f-disaster').value,
          district: document.getElementById('f-district').value,
          unitName: document.getElementById('f-unit').value,
          leadAgency: document.getElementById('f-lead').value,
          supportingAgencies: document.getElementById('f-support').value,
          dueAt: document.getElementById('f-due').value || null,
          severity: state.submit.severity,
          affectedCount: Number(document.getElementById('f-count').value) || 1,
          vulnerableGroups: state.submit.vulnerableGroups,
          reporterName: document.getElementById('f-name').value,
          resourceId: document.getElementById('f-resource').value || null,
          resourceQty: Number(document.getElementById('f-qty').value) || 0,
          description: document.getElementById('f-desc').value,
        }) });
        toast(`Permohonan ${created.id} berhasil diajukan.`, 'success');
        state.focusTicketId = created.id;
        state.trackQuery = created.id;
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

    // Settings & Admin ULIN Panel
    const setA11y = document.getElementById('set-a11y-btn');
    if (setA11y) setA11y.addEventListener('click', () => window.UlinA11y?.openDrawer?.(setA11y));
    const setTheme = document.getElementById('set-theme-btn');
    if (setTheme) setTheme.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; savePref('ulin_theme', state.theme); applyPrefs(); renderView(); });
    const setGuide = document.getElementById('set-guide-btn');
    if (setGuide) setGuide.addEventListener('click', () => openOnboarding(0));
    const resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) resetBtn.addEventListener('click', async () => {
      if (!window.confirm('Reset seluruh data ke data demo ULIN Samarinda?')) return;
      try { await api('/api/reset', { method: 'POST', body: '{}' }); toast('Data demo ULIN direset.', 'success'); await loadAll(); } catch (err) { toast(err.message, 'error'); }
    });
    const swAdmin = document.getElementById('btn-switch-admin');
    if (swAdmin) swAdmin.addEventListener('click', async () => { state.role = 'admin_ulin'; state.settingsTab = 'admin'; await loadAll(); });
    const adminSariBox = document.getElementById('admin-sari-controls');
    if (adminSariBox) {
      window.UlinAvatar?.syncExprButtons?.();
      adminSariBox.querySelectorAll('[data-sari-expr]').forEach((btn) => btn.addEventListener('click', () => {
        const panel = document.getElementById('chat-panel');
        if (panel && panel.hidden) { panel.hidden = false; window.UlinAvatar?.setOpen(true); }
        const expr = btn.getAttribute('data-sari-expr') || 'idle';
        window.UlinAvatar?.setState(expr);
        window.UlinAvatar?.syncExprButtons?.();
      }));
      const voiceSel = document.getElementById('admin-sari-voice-preset');
      if (voiceSel) {
        voiceSel.value = window.UlinAvatar?.getVoicePreset?.() || 'ono_anna';
        voiceSel.addEventListener('change', () => {
          window.UlinAvatar?.setVoicePreset?.(voiceSel.value);
          toast('Karakter suara Sari diperbarui.', 'success');
        });
      }
      const ttsStatusEl = document.getElementById('admin-sari-tts-status');
      if (ttsStatusEl) {
        api('/api/tts/status').then((st) => {
          const label = st?.localGpuReady
            ? 'Mesin aktif: GPU Lokal RTX 3080'
            : 'Mesin aktif: Edge Neural Fallback (0 GB VRAM)';
          ttsStatusEl.textContent = label;
        }).catch(() => {
          ttsStatusEl.textContent = 'Mesin aktif: Mode Demo / Fallback Browser';
        });
      }
      const speakTest = document.getElementById('btn-admin-sari-speak');
      if (speakTest) speakTest.addEventListener('click', () => {
        const panel = document.getElementById('chat-panel');
        if (panel && panel.hidden) { panel.hidden = false; window.UlinAvatar?.setOpen(true); }
        window.UlinAvatar?.setVoiceEnabled?.(true, { silent: true });
        window.UlinAvatar?.speak('Halo! Aku Sari dari Posko Siaga ULIN Samarinda. Suara neural dan sinkronisasi bibir sudah aktif.', { baseExpr: 'happy' });
      });
      const toggleSari = document.getElementById('btn-admin-sari-open');
      if (toggleSari) toggleSari.addEventListener('click', () => {
        const panel = document.getElementById('chat-panel');
        if (!panel) return;
        panel.hidden = !panel.hidden;
        window.UlinAvatar?.setOpen(!panel.hidden);
        if (!panel.hidden) window.UlinAvatar?.setState('wave', { autoRevertMs: 2600 });
      });
    }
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

  function formatChatText(text) {
    return esc(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  }
  function renderChat() {
    const box = document.getElementById('chat-messages');
    const miniAv = window.UlinAvatar ? window.UlinAvatar.renderMiniPortrait() : '';
    const rows = state.chatMessages.map((m) => {
      if (m.who === 'user') {
        return `<div class="chat-msg user">${formatChatText(m.text)}</div>`;
      }
      const actions = (m.actions || []).map((a) => {
        const attr = a.openTicketId ? `data-chat-ticket="${esc(a.openTicketId)}"` : a.navigate ? `data-chat-nav="${esc(a.navigate)}"` : `data-chat-prompt="${esc(a.prompt || '')}"`;
        return `<button type="button" class="chip-btn" ${attr}>${esc(a.label)}</button>`;
      }).join('');
      return `<div class="chat-row-bot"><div class="chat-mini-av" aria-hidden="true">${miniAv}</div><div class="chat-msg bot"><span class="chat-bot-meta">Sari · Meja Bantu</span>${formatChatText(m.text)}${actions ? `<div class="chat-actions-row">${actions}</div>` : ''}${m.source ? `<span class="chat-src">${esc(m.source)}</span>` : ''}</div></div>`;
    });
    if (state.chatLoading) {
      rows.push(`<div class="chat-row-bot"><div class="chat-mini-av" aria-hidden="true">${miniAv}</div><div class="chat-msg bot"><span class="chat-bot-meta">Sari · Meja Bantu</span><div class="chat-loading-note" aria-label="Memeriksa berkas posko">Sari sedang membuka berkas posko...</div></div></div>`);
    }
    box.innerHTML = rows.join('');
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
    state.chatMessages.push({ who: 'user', text: msg });
    state.chatLoading = true;
    window.UlinAvatar?.setState('thinking');
    renderChat();
    try {
      const res = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: msg, activeRole: state.role }) });
      const reply = res.reply || 'Tidak ada balasan.';
      state.chatLoading = false;
      state.chatMessages.push({ who: 'bot', text: reply, source: res.source || 'Data ULIN', actions: res.actions || [] });
      if (res.source) document.getElementById('chat-source-label').textContent = res.source;
      const isAlert = /kritis|menipis|lewat sla/i.test(reply);
      let reactExpr = 'idle';
      if (isAlert) reactExpr = 'alert';
      else if (/\b(makasih|terima kasih|keren|cantik|hebat|mantap|bagus|lucu|suka|sayang)\b/i.test(msg)) reactExpr = 'shy';
      else if (/\b(marah|kesal|lambat|lama banget|parah|buruk|payah|telat|bohong)\b/i.test(msg)) reactExpr = 'angry';
      else if (/\b(sedih|korban|bencana|banjir|kasihan|rusak|meninggal|duka|terdampak)\b/i.test(msg)) reactExpr = 'sad';
      else if (/\b(halo|hai|selamat|pagi|siang|sore|malam|sapa|senang)\b/i.test(msg)) reactExpr = 'happy';
      window.UlinA11y?.updateTranscript?.(reply, isAlert ? 'Prioritas' : 'Sari menjawab');
      window.UlinAvatar?.speak(reply, { baseExpr: reactExpr });
    } catch (err) {
      state.chatLoading = false;
      state.chatMessages.push({ who: 'bot', text: `Error: ${err.message}`, source: 'Error' });
      window.UlinA11y?.updateTranscript?.(`Terjadi gangguan: ${err.message}`, 'Gangguan koneksi');
      window.UlinAvatar?.setState('alert', { caption: 'Koneksi sedang terganggu. Coba lagi sebentar.', autoRevertMs: 2800 });
    }
    renderChat();
  }

  function init() {
    window.UlinAvatar?.mount();
    window.UlinA11y?.setHandlers?.({ onNavigate: navigate, onNotify: toast });
    if (window.UlinA11y?.isReducedMotion?.()) state.cartoonPlaying = false;
    document.addEventListener('ulin:a11ychange', (e) => {
      if (e.detail?.reduceMotion && state.cartoonPlaying) {
        state.cartoonPlaying = false;
        if (state.view === 'dashboard') {
          const player = document.getElementById('cartoon-player');
          if (player) player.classList.add('is-paused');
          const livePill = document.querySelector('#resili-promo-card .promo-live-pill');
          if (livePill) livePill.innerHTML = '<i class="promo-live-dot"></i> Dijeda';
          const playBtn = document.getElementById('btn-ct-play');
          if (playBtn) playBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg><span>Putar</span>';
          document.querySelectorAll('#cartoon-bars .cartoon-bar.active').forEach((b) => b.classList.remove('active'));
        }
      }
    });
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
    document.getElementById('btn-theme-toggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; savePref('ulin_theme', state.theme); applyPrefs(); });
    document.getElementById('device-select').addEventListener('change', (e) => { state.device = e.target.value; applyPrefs(); });
    document.getElementById('btn-exit-device').addEventListener('click', () => { state.device = 'desktop'; applyPrefs(); });
    document.getElementById('role-select').addEventListener('change', (e) => {
      state.role = e.target.value;
      if (state.view !== 'landing' && state.view !== 'auth' && state.view !== 'register' && !canView(state.view, state.role)) {
        state.view = 'dashboard';
      }
      toast(`Peran aktif: ${roleObj(state.role).short}`);
      loadAll();
    });
    document.getElementById('btn-notif-bell').addEventListener('click', () => navigate('notifications'));
    document.getElementById('btn-sidebar-logout').addEventListener('click', async () => {
      await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
      state.user = null;
      try { localStorage.removeItem('ulin_user'); } catch { /* ignore */ }
      toast('Anda telah keluar.');
      navigate('auth');
    });
    document.getElementById('btn-open-sidebar').addEventListener('click', () => { document.getElementById('figma-sidebar').classList.add('open'); document.getElementById('sidebar-backdrop').hidden = false; });
    document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);
    document.getElementById('btn-close-drawer').addEventListener('click', () => { document.getElementById('ticket-drawer').hidden = true; });
    document.getElementById('ticket-drawer').addEventListener('click', (e) => { if (e.target.id === 'ticket-drawer') e.target.hidden = true; });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('ticket-drawer').hidden = true;
        if (state.tourActive) closeOnboarding();
      }
    });
    document.getElementById('btn-open-chat').addEventListener('click', () => {
      const finishChatTour = state.tourActive && state.onboardingStep === 4;
      if (finishChatTour) closeOnboarding();
      document.getElementById('btn-open-chat').classList.remove('spotlight');
      const panel = document.getElementById('chat-panel');
      panel.hidden = finishChatTour ? false : !panel.hidden;
      window.UlinAvatar?.setOpen(!panel.hidden);
      if (!panel.hidden) {
        window.UlinAvatar?.setState('wave');
        document.getElementById('chat-input')?.focus();
      }
      if (finishChatTour) toast('Asisten siap digunakan. Silakan tulis pertanyaan Anda.', 'success');
    });
    document.getElementById('btn-close-chat').addEventListener('click', () => {
      document.getElementById('chat-panel').hidden = true;
      window.UlinAvatar?.setOpen(false);
    });
    document.getElementById('btn-print-ticket').addEventListener('click', () => window.print());
    document.getElementById('btn-open-guide').addEventListener('click', () => {
      if (['landing', 'auth', 'register'].includes(state.view)) navigate('dashboard');
      openOnboarding(0);
    });
    document.getElementById('btn-tour-close').addEventListener('click', closeOnboarding);
    document.getElementById('btn-tour-skip').addEventListener('click', closeOnboarding);
    document.getElementById('btn-tour-prev').addEventListener('click', () => showTourStep(state.onboardingStep - 1));
    document.getElementById('btn-tour-next').addEventListener('click', () => {
      if (state.onboardingStep >= TOUR_STEPS.length - 1) {
        closeOnboarding();
        document.getElementById('chat-panel').hidden = false;
        window.UlinAvatar?.setOpen(true);
        window.UlinAvatar?.setState('wave');
        document.getElementById('chat-input')?.focus();
        toast('Asisten siap digunakan. Silakan tulis pertanyaan Anda.', 'success');
      } else {
        showTourStep(state.onboardingStep + 1);
      }
    });
    const chatInp = document.getElementById('chat-input');
    if (chatInp) {
      chatInp.addEventListener('focus', () => {
        if (!['thinking', 'speaking'].includes(window.UlinAvatar?.getState())) window.UlinAvatar?.setState('listening');
      });
      chatInp.addEventListener('input', () => {
        if (!['thinking', 'speaking'].includes(window.UlinAvatar?.getState())) window.UlinAvatar?.setState('listening');
      });
      chatInp.addEventListener('blur', () => {
        if (window.UlinAvatar?.getState() === 'listening') window.UlinAvatar?.setState('idle');
      });
    }
    window.addEventListener('resize', positionTour);
    window.addEventListener('scroll', positionTour, { passive: true });
    document.querySelectorAll('#chat-quick [data-chat-prompt]').forEach((b) => b.addEventListener('click', () => sendChat(b.getAttribute('data-chat-prompt'))));
    document.getElementById('chat-form').addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('chat-input'); sendChat(inp.value); inp.value = ''; });
    loadAll();
    ensurePromoLoop();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
