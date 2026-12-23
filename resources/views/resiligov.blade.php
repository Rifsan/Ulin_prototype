<!doctype html>
<html lang="id" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="ResiliGov — Siaga Saat Dibutuhkan. Pusat Kendali Layanan Darurat Publik (AXIS 2026 Kategori B)">
  <title>ResiliGov — Siaga Saat Dibutuhkan.</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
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
      <!-- Compact Utility Bar (Demo controls for judges) -->
      <div class="utility-strip" role="region" aria-label="Pengaturan demo dan perangkat">
        <div class="utility-left">
          <button type="button" class="util-link" data-view="landing">Landing</button>
          <button type="button" class="util-link" data-view="auth">Masuk</button>
          <button type="button" class="util-link" data-view="register">Daftar</button>
          <button type="button" class="util-link" data-view="dashboard">Dashboard</button>
          <button type="button" class="util-link" id="btn-util-admin">Admin Panel</button>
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
              <option value="kelurahan">Kelurahan (L1)</option>
              <option value="bpbd">BPBD / Dinas (L2)</option>
              <option value="petugas">Petugas Lapangan</option>
              <option value="pimpinan">Pimpinan / Publik</option>
              <option value="admin">Admin</option>
            </select>
          </label>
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

      <!-- Workspace Layout: Exact 8 Figma Sidebar Menu Items + Keluar -->
      <div id="workspace-layout" class="workspace-layout" hidden>
        <div id="sidebar-backdrop" class="sidebar-backdrop" hidden></div>

        <aside id="figma-sidebar" class="figma-sidebar" aria-label="Navigasi utama ResiliGov">
          <div class="sidebar-brand">
            <button type="button" class="brand-btn" data-view="landing" aria-label="Kembali ke Beranda publik">
              <svg class="rg-tri-logo" width="32" height="32" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M24 6 L41 36 C42.2 38 40.7 40.5 38.4 40.5 H26 L31 32 L21 14 Z" fill="#C97556"/>
                <path d="M24 6 L7 36 C5.8 38 7.3 40.5 9.6 40.5 H22 L17 32 L27 14 Z" fill="#F1B49C"/>
                <path d="M17 32 H38.4 C40.7 32 41.5 34.5 40.2 36.8 L37.8 40.5 H9.6 C7.5 40.5 6.8 38.4 8 36.6 Z" fill="#6F4C5A" fill-opacity="0.88"/>
              </svg>
              <span class="brand-name-side">ResiliGov</span>
            </button>
            <button type="button" class="sidebar-close-btn" id="btn-close-sidebar" aria-label="Tutup sidebar">✕</button>
          </div>

          <nav class="sidebar-nav" aria-label="Menu Figma ResiliGov">
            <button type="button" class="nav-item active" data-view="dashboard">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/></svg>
              <span>Dashboard</span>
            </button>
            <button type="button" class="nav-item" data-view="submit">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/><line x1="8" y1="9" x2="11" y2="9"/></svg>
              <span>Pengajuan</span>
            </button>
            <button type="button" class="nav-item" data-view="queue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Persetujuan</span>
              <span class="nav-badge" id="sidebar-queue-count" hidden>0</span>
            </button>
            <button type="button" class="nav-item" data-view="map">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
              <span>Peta Respons</span>
            </button>
            <button type="button" class="nav-item" data-view="execution">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Tindak Lanjut</span>
            </button>
            <button type="button" class="nav-item" data-view="tracking">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="10"/></svg>
              <span>Pelacakan Permohonan</span>
            </button>
            <button type="button" class="nav-item" data-view="audit">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="10" y2="18"/></svg>
              <span>Audit Trail</span>
            </button>
            <button type="button" class="nav-item" data-view="settings">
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
            <strong>ResiliGov</strong>
            <span class="mobile-role-chip" id="mobile-role-chip">Warga</span>
          </div>

          <header class="page-banner">
            <div>
              <h1 id="banner-title" class="banner-title">Dashboard</h1>
              <p id="banner-sub" class="banner-sub">Ringkasan operasional layanan darurat publik.</p>
            </div>
            <div class="banner-right">
              <div class="notif-wrap">
                <button type="button" id="btn-notif-bell" class="notif-btn" aria-label="Notifikasi SLA dan stok" aria-expanded="false">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                  <span id="notif-count" class="notif-badge" hidden>0</span>
                </button>
                <div id="notif-panel" class="notif-panel" hidden></div>
              </div>
              <span id="conn-pill" class="conn-pill api">API Laravel</span>
              <span class="banner-pill" id="banner-role-pill">Warga / Pemohon</span>
            </div>
          </header>

          <main id="workspace-content" class="workspace-content view-enter">
            <div class="skeleton-wrap" aria-busy="true">
              <div class="skeleton sk-hero"></div>
              <div class="skeleton sk-card"></div>
            </div>
          </main>
        </div>
      </div>

      <!-- Ticket Detail Drawer -->
      <div id="ticket-drawer" class="drawer-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div class="drawer-panel">
          <div class="drawer-header">
            <div>
              <div class="drawer-code" id="drawer-code">RGV-2026-000</div>
              <h2 id="drawer-title" class="drawer-title">Detail Tiket</h2>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-print-ticket" title="Cetak atau Simpan PDF Berita Acara">Cetak / PDF</button>
              <button type="button" class="icon-close-btn" id="btn-close-drawer" aria-label="Tutup detail tiket">✕</button>
            </div>
          </div>
          <div id="drawer-body" class="drawer-body"></div>
        </div>
      </div>

      <!-- Floating Asisten Siaga (Hybrid 9Router AI Chatbot) -->
      <div id="chat-widget" class="chat-widget">
        <div id="chat-panel" class="chat-panel" hidden>
          <div class="chat-header">
            <div>
              <strong>Asisten Siaga</strong>
              <span class="chat-sub" id="chat-source-label">Laravel Live Data</span>
            </div>
            <button type="button" class="icon-close-btn" id="btn-close-chat" aria-label="Tutup Asisten Siaga">✕</button>
          </div>
          <div id="chat-messages" class="chat-messages"></div>
          <div class="chat-quick" id="chat-quick">
            <button type="button" class="chip-btn" data-chat-prompt="Apa yang paling kritis sekarang?">Kritis</button>
            <button type="button" class="chip-btn" data-chat-prompt="Bagaimana kondisi stok logistik?">Stok Posko</button>
            <button type="button" class="chip-btn" data-chat-prompt="Cek tiket RGV-2026-002">RGV-2026-002</button>
          </div>
          <form id="chat-form" class="chat-form">
            <input type="text" id="chat-input" class="input" placeholder="Tanya tiket, stok, atau lapor..." autocomplete="off">
            <button type="submit" class="btn btn-primary btn-sm">Kirim</button>
          </form>
        </div>
        <button type="button" id="btn-open-chat" class="chat-fab" aria-label="Buka Asisten Siaga">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>Asisten</span>
        </button>
      </div>

      <!-- Real-Time Interactive Spotlight Coachmark Walkthrough (Non-Tech Friendly) -->
      <div id="tour-layer" class="tour-layer" hidden>
        <div id="tour-highlight" class="tour-highlight" aria-hidden="true"></div>
        <div id="tour-popover" class="tour-popover" role="dialog" aria-modal="false" aria-labelledby="tour-title">
          <div class="tour-head">
            <div>
              <span class="tour-kicker" id="tour-step-label">Langkah 1 dari 5</span>
              <h2 id="tour-title" class="tour-title">Klik Menu Pengajuan</h2>
            </div>
            <button type="button" class="icon-close-btn" id="btn-tour-close" aria-label="Tutup panduan">✕</button>
          </div>
          <div class="tour-body">
            <div class="tour-dots" id="tour-dots" aria-hidden="true"></div>
            <p id="tour-desc" class="tour-desc"></p>
            <div id="tour-cue" class="tour-cue">👉 Klik area yang menyala</div>
            <div id="tour-helper"></div>
          </div>
          <div class="tour-footer">
            <label class="tour-check">
              <input type="checkbox" id="tour-dont-show">
              Jangan tampilkan otomatis
            </label>
            <div class="tour-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-tour-skip">Lewati</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-tour-prev">←</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-tour-next">Lanjut →</button>
            </div>
          </div>
        </div>
      </div>

      <div id="toast-container" class="toast-container" role="status" aria-live="polite" aria-atomic="true"></div>
    </div>
  </div>

  <script src="/js/resiligov.js?v={{ filemtime(public_path('js/resiligov.js')) }}" defer></script>
</body>
</html>
