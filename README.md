# ResiliGov - Sistem Layanan Darurat Publik

**Kategori Studi Kasus:** Kategori B - *Organizational Management & Governance* (AXIS 2026 / GALAKSI 2026)

Aplikasi web tata kelola layanan dan bantuan darurat publik berbasis **Laravel 13 Native (Blade + Pure CSS + Vanilla JS)** tanpa Vue, React, atau build step tambahan.

## Fitur Utama
- **UI Selaras Figma:** Beranda publik (*"Siaga Saat Dibutuhkan."*), Login & Register split-screen, Sidebar gelap `#3E3037` dengan pill aktif terracotta `#C97556`, Mode Gelap/Terang, dan Pratinjau Multi-Perangkat (Laptop, MacBook, Tablet, iPhone, Android).
- **Multi-Level Approval Workflow:** Warga → Kelurahan (L1) → BPBD/Dinas (L2) → Petugas Lapangan (wajib foto bukti) → Konfirmasi Warga (*closed-loop*).
- **Peta Respons Interaktif, Pelacakan & Audit Trail:** Sebaran 6 kelurahan, statistik SVG (Donut, Gauge, alur 6 tahap, SDG), tabel Audit Trail lengkap, dan penyamaran privasi otomatis untuk peran publik/pimpinan.
- **Stok Logistik Posko Atomik:** Pengecekan dan pengurangan stok bersyarat (`WHERE stock >= qty`) di dalam `DB::transaction()`.
- **Autentikasi & Admin Panel:** Login email/username + sandi, Register akun baru, quick login demo Google/Facebook, serta Admin Panel untuk manajemen pengguna & ringkasan sistem.
- **Asisten Siaga Hybrid (9Router API):** Otomatis memakai API 9Router jika `NINEROUTER_API_KEY` diisi di `.env`, dan fallback otomatis ke rule engine jika kosong atau offline.

## Cara Menjalankan Lokal
```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```
Buka `http://127.0.0.1:8000/`.

## Akun Demo (Sandi: `resiligov2026`)
| Peran | Username | Email |
|---|---|---|
| Admin | `admin` | `admin@resiligov.go.id` |
| Kelurahan (L1) | `rahma` | `rahma@resiligov.go.id` |
| BPBD / Dinas (L2) | `hendra` | `hendra@resiligov.go.id` |
| Petugas Lapangan | `timalpha` | `timalpha@resiligov.go.id` |
| Warga | `warga` | `warga@resiligov.go.id` |
| Pimpinan / Publik | `pimpinan` | `pimpinan@resiligov.go.id` |

## Konfigurasi Opsional `.env`
```env
# Proteksi endpoint POST /api/reset di mode produksi
ALLOW_DEMO_RESET=true

# Chatbot Hybrid 9Router (OpenAI-compatible)
NINEROUTER_BASE_URL=http://127.0.0.1:20128/v1
NINEROUTER_API_KEY=
NINEROUTER_MODEL=tier-mid
NINEROUTER_TIMEOUT=25
```
