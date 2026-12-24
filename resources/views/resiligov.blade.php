<!doctype html>
<html lang="id" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="ULIN - Siaga Saat Dibutuhkan. Platform Tata Kelola Layanan Darurat Publik Kota Samarinda.">
  <title>ULIN - Siaga Saat Dibutuhkan | Kota Samarinda</title>
  <link id="ulin-favicon" rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="/css/resiligov.css?v={{ filemtime(public_path('css/resiligov.css')) }}">
</head>
<body>
  <a href="#main-region" class="skip-link">Lewati ke konten utama</a>

  <div id="device-stage" class="device-stage-root">
    <div id="device-stage-bar" class="device-stage-bar" hidden>
      <span>Pratinjau Perangkat: <strong id="device-stage-label">Penuh / Laptop</strong> (<span id="device-stage-width">100%</span>)</span>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-exit-device">Kembali ke Penuh</button>
    </div>

    <div id="app-shell" class="app-shell">
      <!-- Utility Bar -->
      <div class="utility-strip" role="region" aria-label="Pengaturan demo dan perangkat">
        <div class="utility-left">
          <button type="button" class="util-link" data-view="landing">Landing</button>
          <button type="button" class="util-link" data-view="auth">Masuk</button>
          <button type="button" class="util-link" data-view="register">Daftar</button>
          <button type="button" class="util-link" data-view="dashboard">Dashboard</button>
          <button type="button" class="util-link" data-view="notifications">Notifikasi</button>
          <button type="button" class="util-link" id="btn-util-admin">Admin ULIN</button>
        </div>
        <div class="utility-right">
          <label class="util-pill" title="Mode Tampilan Perangkat">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            <select id="device-select" class="util-select" aria-label="Pilih mode tampilan perangkat">
              <option value="desktop">Penuh / Laptop</option>
              <option value="macbook">MacBook 14"</option>
              <option value="tablet">Tablet / iPad</option>
              <option value="iphone">iPhone (390px)</option>
              <option value="android">Android (412px)</option>
            </select>
          </label>
          <label class="util-pill" title="Ganti Peran Demo">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/></svg>
            <select id="role-select" class="util-select" aria-label="Ganti peran demo pengguna">
              <option value="warga">Warga</option>
              <option value="petugas">Petugas</option>
              <option value="verifikator">Verifikator</option>
              <option value="admin_instansi">Admin Instansi</option>
              <option value="koordinator">Koordinator</option>
              <option value="admin_ulin">Admin ULIN</option>
            </select>
          </label>
          <button type="button" id="btn-open-a11y" class="util-btn util-a11y-btn" aria-expanded="false" aria-controls="a11y-drawer" title="Buka Mode Disabilitas (Alt+A)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M5 8.5h14"/><path d="M12 8.5v5.5"/><path d="M9 20l3-6 3 6"/></svg>
            <span>Aksesibilitas</span>
            <span id="a11y-active-dot" class="a11y-active-dot" hidden aria-hidden="true"></span>
          </button>
          <button type="button" id="btn-open-guide" class="util-btn" title="Lihat tutorial singkat">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            <span>Panduan</span>
          </button>
          <button type="button" id="btn-theme-toggle" class="util-btn" aria-label="Ganti mode gelap atau terang">
            <svg id="theme-icon-moon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg id="theme-icon-sun" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            <span id="theme-label">Gelap</span>
          </button>
        </div>
      </div>

      <!-- Full-bleed region for Beranda Publik (Landing), Login & Register -->
      <div id="fullbleed-region" class="fullbleed-region"></div>

      <!-- Workspace Layout -->
      <div id="workspace-layout" class="workspace-layout" hidden>
        <div id="sidebar-backdrop" class="sidebar-backdrop" hidden></div>

        <aside id="figma-sidebar" class="figma-sidebar" aria-label="Navigasi utama ULIN">
          <div class="sidebar-brand">
            <button type="button" class="brand-btn" data-view="landing" aria-label="Kembali ke Beranda publik">
              <svg class="ulin-badge-logo ulin-logo-svg ulin-logo-sidebar" width="34" height="34" viewBox="0 0 48 48" aria-hidden="true">
                <rect class="ulin-logo-bg" width="48" height="48" rx="11"/>
                <rect class="ulin-logo-ring" x="1.5" y="1.5" width="45" height="45" rx="9.5" fill="none" stroke-width="1.5"/>
                <path class="ulin-logo-fg" d="M11 10H19V18L15 21L11 18V10Z"/>
                <path class="ulin-logo-fg" d="M11 19L15 22L19 19V25L15 28L11 25V19Z"/>
                <path class="ulin-logo-fg" d="M11 26L15 29L19 26V33L15 36.5L11 33V26Z"/>
                <path class="ulin-logo-fg" d="M29 10H37V18L33 21L29 18V10Z"/>
                <path class="ulin-logo-fg" d="M29 19L33 22L37 19V25L33 28L29 25V19Z"/>
                <path class="ulin-logo-fg" d="M29 26L33 29L37 26V33L33 36.5L29 33V26Z"/>
                <path class="ulin-logo-fg" d="M20 27H28V35.5L24 39.5L20 35.5V27Z"/>
              </svg>
              <span class="brand-name-side">ULIN</span>
            </button>
            <button type="button" class="sidebar-close-btn" id="btn-close-sidebar" aria-label="Tutup sidebar">&times;</button>
          </div>

          <nav class="sidebar-nav" aria-label="Menu ULIN">
            <button type="button" class="nav-item active" data-view="dashboard" data-roles="warga,petugas,verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/></svg>
              <span>Dashboard</span>
            </button>
            <button type="button" class="nav-item" data-view="submit" data-roles="warga,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/><line x1="8" y1="9" x2="11" y2="9"/></svg>
              <span>Pengajuan</span>
            </button>
            <button type="button" class="nav-item" data-view="queue" data-roles="verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Persetujuan</span>
              <span class="nav-badge" id="sidebar-queue-count" hidden>0</span>
            </button>
            <button type="button" class="nav-item" data-view="map" data-roles="warga,petugas,verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
              <span>Peta Respons</span>
            </button>
            <button type="button" class="nav-item" data-view="execution" data-roles="petugas,verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Tindak Lanjut</span>
            </button>
            <button type="button" class="nav-item" data-view="tracking" data-roles="warga,petugas,verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="10"/></svg>
              <span>Pelacakan Permohonan</span>
            </button>
            <button type="button" class="nav-item" data-view="audit" data-roles="verifikator,admin_instansi,koordinator,admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="10" y2="18"/></svg>
              <span>Audit Trail</span>
            </button>
            <button type="button" class="nav-item" data-view="settings" data-roles="admin_ulin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>
              <span>Pengaturan</span>
            </button>
          </nav>

          <div class="sidebar-bottom">
            <button type="button" class="nav-item nav-logout" id="btn-sidebar-logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <div class="workspace-main" id="main-region" tabindex="-1">
          <div class="mobile-topbar">
            <button type="button" class="mobile-menu-btn" id="btn-open-sidebar" aria-label="Buka menu sidebar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <strong>ULIN</strong>
            <span class="mobile-role-chip" id="mobile-role-chip">Warga</span>
          </div>

          <header class="page-banner">
            <div class="banner-copy">
              <div class="banner-kicker" id="banner-kicker">ULIN / DASHBOARD · KOTA SAMARINDA</div>
              <h1 id="banner-title" class="banner-title">Dashboard</h1>
              <p id="banner-sub" class="banner-sub">Ringkasan operasional layanan darurat publik Kota Samarinda.</p>
            </div>
            <div class="banner-right">
              <button type="button" id="btn-notif-bell" class="notif-btn" aria-label="Buka pusat notifikasi" title="Pusat Notifikasi 6 Peran">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                <span id="notif-count" class="notif-badge" hidden>0</span>
              </button>
              <span class="banner-pill" id="banner-role-pill">Dina Pratiwi · Warga</span>
            </div>
          </header>

          <main id="workspace-content" class="workspace-content view-enter">
            <div class="skeleton-wrap" aria-busy="true">
              <div class="skeleton sk-hero"></div>
              <div class="skeleton sk-card"></div>
            </div>
          </main>

          <footer class="ulin-footer">
            <span id="conn-pill" class="conn-pill api">Terhubung</span>
            <span>ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.</span>
          </footer>
        </div>
      </div>

      <!-- Ticket Detail Drawer -->
      <div id="ticket-drawer" class="drawer-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div class="drawer-panel">
          <div class="drawer-header">
            <div>
              <div class="drawer-code" id="drawer-code">ULIN-0000</div>
              <h2 id="drawer-title" class="drawer-title">Detail Tiket</h2>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-print-ticket" title="Cetak atau Simpan PDF Berita Acara">Cetak / PDF</button>
              <button type="button" class="icon-close-btn" id="btn-close-drawer" aria-label="Tutup detail tiket">&times;</button>
            </div>
          </div>
          <div id="drawer-body" class="drawer-body"></div>
        </div>
      </div>

      <!-- Floating Meja Bantu ULIN + Unclipped Full-Body Sari Standee -->
      <div id="chat-widget" class="chat-widget">
        <div class="chat-workspace-wrap">
          <div id="sari-fullbody-dock" class="sari-fullbody-dock" hidden role="button" tabindex="0" aria-label="Standee full-body Sari petugas Meja Bantu ULIN. Klik untuk ganti ekspresi.">
            <canvas id="sari-fullbody-canvas" class="sari-rig-canvas"></canvas>
            <span class="sari-dock-shadow" aria-hidden="true"></span>
          </div>
          <div id="chat-panel" class="chat-panel" hidden>
            <div class="chat-header">
              <div class="chat-header-title-group">
                <strong class="chat-header-title">Meja Bantu ULIN</strong>
                <span class="chat-sub" id="chat-source-label">Sari · Posko Samarinda</span>
              </div>
              <div class="chat-header-actions">
                <button type="button" class="av-hdr-btn" id="btn-avatar-voice" aria-pressed="false" title="Aktifkan suara balasan">Suara</button>
                <button type="button" class="av-hdr-btn" id="btn-avatar-collapse" title="Ringkas atau luaskan tampilan karakter">Ringkas</button>
                <button type="button" class="icon-close-btn" id="btn-close-chat" aria-label="Tutup Meja Bantu ULIN">&times;</button>
              </div>
            </div>
            <div class="chat-tajong-strip" aria-hidden="true"></div>
            <div id="avatar-stage" class="avatar-stage state-idle">
              <div class="avatar-stage-viewport">
                <div class="avatar-hud-top">
                  <span class="avatar-nameplate">SARI · POSKO SIAGA</span>
                  <span id="avatar-status-pill" class="avatar-status-pill">
                    <i class="avatar-status-dot" aria-hidden="true"></i>
                    <span id="avatar-status-text">Siaga</span>
                  </span>
                </div>
                <div id="avatar-stage-canvas" class="avatar-stage-canvas" role="button" tabindex="0" aria-label="Sapa Sari petugas Meja Bantu ULIN"></div>
              </div>
              <div class="avatar-caption-bar">
                <span id="avatar-caption" class="avatar-caption">Posko Samarinda siap. Pilih ekspresi atau tanya tiket di bawah.</span>
                <button type="button" class="avatar-mini-btn" id="btn-avatar-wave">Sapa</button>
              </div>
              <div class="av-expr-bar" role="group" aria-label="Pilih ekspresi anime Sari">
                <button type="button" class="av-expr-btn active" data-sari-expr="idle" aria-pressed="true">Siaga</button>
                <button type="button" class="av-expr-btn" data-sari-expr="happy" aria-pressed="false">Senang</button>
                <button type="button" class="av-expr-btn" data-sari-expr="shy" aria-pressed="false">Malu</button>
                <button type="button" class="av-expr-btn" data-sari-expr="angry" aria-pressed="false">Marah</button>
                <button type="button" class="av-expr-btn" data-sari-expr="sad" aria-pressed="false">Sedih</button>
                <button type="button" class="av-expr-btn" data-sari-expr="thinking" aria-pressed="false">Berpikir</button>
                <button type="button" class="av-expr-btn" data-sari-expr="alert" aria-pressed="false">Waspada</button>
              </div>
            </div>
            <div id="a11y-transcript-banner" class="a11y-transcript-banner" hidden aria-label="Transkrip visual Meja Bantu Sari">
              <div class="a11y-transcript-head">
                <span class="a11y-transcript-tag" id="a11y-transcript-tag">TRANSKRIP VISUAL · SARI</span>
                <span class="a11y-transcript-state" id="a11y-transcript-state">Siaga</span>
              </div>
              <p class="a11y-transcript-text" id="a11y-transcript-text">Setiap balasan Sari ditampilkan penuh sebagai teks di sini tanpa bergantung pada audio.</p>
            </div>
            <div id="chat-messages" class="chat-messages"></div>
            <div class="chat-quick" id="chat-quick" aria-label="Pilihan pertanyaan cepat">
              <button type="button" class="chip-btn vn-choice" data-chat-prompt="Cek tiket ULIN-0151">Periksa tiket ULIN-0151</button>
              <button type="button" class="chip-btn vn-choice" data-chat-prompt="Apa yang paling kritis sekarang?">Laporan kritis aktif</button>
              <button type="button" class="chip-btn vn-choice" data-chat-prompt="Bagaimana kondisi stok logistik?">Cek stok posko</button>
              <button type="button" class="chip-btn vn-choice" data-chat-prompt="Bagaimana alur persetujuan di ULIN?">Alur 6 peran ULIN</button>
            </div>
            <div id="chat-mic-status" class="chat-mic-status" hidden></div>
            <form id="chat-form" class="chat-form">
              <input type="text" id="chat-input" class="input" placeholder="Ketik tiket atau tanya..." autocomplete="off">
              <button type="button" class="mic-btn chat-mic-btn" data-mic-target="chat-input" aria-label="Dikte suara untuk pesan Meja Bantu ULIN" aria-pressed="false" title="Input suara Bahasa Indonesia (id-ID)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                <span class="mic-label">Dikte</span>
              </button>
              <button type="submit" class="btn btn-primary btn-sm">Kirim</button>
            </form>
          </div>
        </div>
        <button type="button" id="btn-open-chat" class="chat-fab" aria-label="Buka Meja Bantu ULIN bersama Sari">
          <span id="chat-fab-avatar" class="chat-fab-avatar" aria-hidden="true"></span>
          <span class="chat-fab-copy">
            <strong>Tanya Sari</strong>
            <small>Meja Bantu ULIN</small>
          </span>
        </button>
      </div>

      <!-- Panduan Interaktif -->
      <div id="tour-layer" class="tour-layer" hidden>
        <div id="tour-highlight" class="tour-highlight" aria-hidden="true"></div>
        <div id="tour-popover" class="tour-popover" role="dialog" aria-modal="false" aria-labelledby="tour-title">
          <div class="tour-head">
            <div>
              <span class="tour-kicker" id="tour-step-label">Langkah 1 dari 5</span>
              <h2 id="tour-title" class="tour-title">Buka Menu Pengajuan</h2>
            </div>
            <button type="button" class="icon-close-btn" id="btn-tour-close" aria-label="Tutup panduan">&times;</button>
          </div>
          <div class="tour-body">
            <div class="tour-dots" id="tour-dots" aria-hidden="true"></div>
            <p id="tour-desc" class="tour-desc"></p>
            <div id="tour-cue" class="tour-cue">Klik area yang disorot</div>
            <div id="tour-helper"></div>
          </div>
          <div class="tour-footer">
            <label class="tour-check">
              <input type="checkbox" id="tour-dont-show">
              Jangan tampilkan otomatis
            </label>
            <div class="tour-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-tour-skip">Lewati</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-tour-prev">Kembali</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-tour-next">Lanjut</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Mode Disabilitas / Aksesibilitas Drawer -->
      <div id="a11y-drawer" class="drawer-backdrop a11y-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="a11y-drawer-title">
        <div class="drawer-panel a11y-panel">
          <div class="drawer-header a11y-header">
            <div>
              <div class="drawer-code">ULIN / AKSESIBILITAS · ALT+A</div>
              <h2 id="a11y-drawer-title" class="drawer-title">Mode Disabilitas</h2>
            </div>
            <button type="button" class="icon-close-btn" id="btn-close-a11y" aria-label="Tutup panel Mode Disabilitas">&times;</button>
          </div>
          <div class="drawer-body a11y-body">
            <div class="a11y-summary-bar">
              <span id="a11y-summary-label" class="a11y-summary-label">Pengaturan standar aktif</span>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-a11y-reset">Reset Default</button>
            </div>

            <section class="a11y-section" aria-labelledby="a11y-sec-presets">
              <h3 id="a11y-sec-presets" class="a11y-sec-title">Preset 1-Klik</h3>
              <div class="a11y-preset-grid">
                <button type="button" class="a11y-preset-card" data-a11y-preset="low_vision" aria-pressed="false">
                  <span class="a11y-preset-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
                  </span>
                  <strong>Low Vision / Tunanetra</strong>
                  <small>Kontras tinggi AAA, teks 140%, fokus 4px, baca layar suara id-ID.</small>
                </button>
                <button type="button" class="a11y-preset-card" data-a11y-preset="motor" aria-pressed="false">
                  <span class="a11y-preset-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>
                  </span>
                  <strong>Motorik &amp; Lansia</strong>
                  <small>Target klik 50px, jarak lega, animasi mati, dikte suara diperbesar.</small>
                </button>
                <button type="button" class="a11y-preset-card" data-a11y-preset="dyslexia" aria-pressed="false">
                  <span class="a11y-preset-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="16" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>
                  </span>
                  <strong>Ramah Disleksia</strong>
                  <small>Spasi huruf, kata, dan baris lega, sans-serif rata, garis bantu baca.</small>
                </button>
                <button type="button" class="a11y-preset-card" data-a11y-preset="deaf" aria-pressed="false">
                  <span class="a11y-preset-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 12h4"/><path d="M14 12h4"/><path d="M6 15h8"/></svg>
                  </span>
                  <strong>Tunarungu</strong>
                  <small>Banner notifikasi &amp; transkrip visual jelas, suara otomatis mati.</small>
                </button>
              </div>
            </section>

            <section class="a11y-section" aria-labelledby="a11y-sec-scale">
              <h3 id="a11y-sec-scale" class="a11y-sec-title">Ukuran Teks</h3>
              <div class="a11y-scale-row" role="group" aria-label="Pilih skala ukuran teks">
                <button type="button" class="a11y-scale-btn active" data-a11y-scale="100" aria-pressed="true">100%</button>
                <button type="button" class="a11y-scale-btn" data-a11y-scale="120" aria-pressed="false">120%</button>
                <button type="button" class="a11y-scale-btn" data-a11y-scale="140" aria-pressed="false">140%</button>
              </div>
            </section>

            <section class="a11y-section" aria-labelledby="a11y-sec-controls">
              <h3 id="a11y-sec-controls" class="a11y-sec-title">Kontrol Individual</h3>
              <div class="a11y-toggle-list">
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="highContrast">
                  <span class="a11y-switch-copy"><strong>Kontras Tinggi AAA</strong><small>Latar hitam pekat, teks putih, fokus kuning #ffe600 (4px).</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="bigTargets">
                  <span class="a11y-switch-copy"><strong>Target Klik Besar</strong><small>Tinggi tombol minimal 50px dengan jarak lebih lega.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="dyslexiaFont">
                  <span class="a11y-switch-copy"><strong>Ramah Disleksia</strong><small>Nonaktifkan huruf miring/serif rapat, spasi baris 1.85.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="readingGuide">
                  <span class="a11y-switch-copy"><strong>Garis Bantu Baca</strong><small>Pita baca horizontal mengikuti kursor, sentuhan, atau fokus.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="reduceMotion">
                  <span class="a11y-switch-copy"><strong>Kurangi Gerak / Animasi</strong><small>Hentikan animasi CSS, kartun, dan gerakan avatar Sari.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="screenReader">
                  <span class="a11y-switch-copy"><strong>Baca Layar Suara (id-ID)</strong><small>Bacakan tombol atau kolom yang difokus/diklik.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="deafVisual">
                  <span class="a11y-switch-copy"><strong>Mode Visual Tunarungu</strong><small>Banner &amp; transkrip visual jelas; matikan suara TTS otomatis.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
                <button type="button" role="switch" aria-checked="false" class="a11y-switch-row" data-a11y-toggle="dictationEnabled">
                  <span class="a11y-switch-copy"><strong>Input Suara / Dikte Diperbesar</strong><small>Perbesar tombol mikrofon di form Pengajuan &amp; Chatbox.</small></span>
                  <span class="a11y-switch-state">Mati</span>
                </button>
              </div>
            </section>

            <section class="a11y-section" aria-labelledby="a11y-sec-tts">
              <h3 id="a11y-sec-tts" class="a11y-sec-title">Pembaca Layar (Speech Synthesis id-ID)</h3>
              <div class="a11y-tts-actions">
                <button type="button" class="btn btn-primary btn-sm" id="btn-a11y-read-page">Bacakan Halaman Ini</button>
                <button type="button" class="btn btn-secondary btn-sm" id="btn-a11y-stop-tts">Hentikan Suara</button>
              </div>
              <p id="a11y-tts-status" class="a11y-tts-status">Siap membacakan halaman dalam Bahasa Indonesia (id-ID).</p>
            </section>

            <section class="a11y-section" aria-labelledby="a11y-sec-keys">
              <h3 id="a11y-sec-keys" class="a11y-sec-title">Pintasan Keyboard</h3>
              <dl class="a11y-shortcut-list">
                <div><dt><kbd>Alt</kbd>+<kbd>A</kbd></dt><dd>Buka / tutup panel Aksesibilitas</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>R</kbd></dt><dd>Bacakan ringkasan halaman aktif</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>S</kbd></dt><dd>Hentikan suara &amp; dikte</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>1</kbd></dt><dd>Dashboard</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>2</kbd></dt><dd>Pengajuan</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>3</kbd></dt><dd>Persetujuan</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>4</kbd></dt><dd>Peta Respons</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>5</kbd></dt><dd>Tindak Lanjut</dd></div>
                <div><dt><kbd>Alt</kbd>+<kbd>6</kbd></dt><dd>Pelacakan Permohonan</dd></div>
                <div><dt><kbd>Esc</kbd></dt><dd>Tutup panel / hentikan dikte</dd></div>
              </dl>
            </section>
          </div>
        </div>
      </div>

      <!-- Visual Notification Banner for Deaf/Hard-of-Hearing Mode -->
      <div id="a11y-visual-banner" class="a11y-visual-banner" hidden role="region" aria-label="Notifikasi visual" aria-live="off">
        <div class="a11y-visual-badge-row">
          <span class="a11y-visual-tag" id="a11y-visual-tag">INFORMASI</span>
          <span class="a11y-visual-time" id="a11y-visual-time"></span>
        </div>
        <p class="a11y-visual-text" id="a11y-visual-text"></p>
        <button type="button" class="a11y-visual-close" id="btn-close-visual-banner" aria-label="Tutup banner notifikasi">&times;</button>
      </div>

      <!-- Reading Guide Band -->
      <div id="a11y-reading-guide" class="a11y-reading-guide" hidden aria-hidden="true"></div>

      <!-- Screen Reader Live Announcer -->
      <div id="a11y-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>

      <div id="toast-container" class="toast-container" role="status" aria-live="off" aria-atomic="false"></div>
    </div>
  </div>

  <script src="/js/ulin-local-api.js?v={{ filemtime(public_path('js/ulin-local-api.js')) }}" defer></script>
  <script src="/js/ulin-avatar.js?v={{ filemtime(public_path('js/ulin-avatar.js')) }}" defer></script>
  <script src="/js/ulin-a11y.js?v={{ filemtime(public_path('js/ulin-a11y.js')) }}" defer></script>
  <script src="/js/resiligov.js?v={{ filemtime(public_path('js/resiligov.js')) }}" defer></script>
</body>
</html>
