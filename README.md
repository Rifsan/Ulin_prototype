# ULIN - Sistem Layanan Darurat Publik (Kota Samarinda)

Aplikasi web tata kelola layanan dan bantuan darurat publik Kota Samarinda berbasis **Laravel 13 Native (Blade + Pure CSS + Vanilla JS)** tanpa Vue, React, atau build step tambahan.

## Fitur Utama
- **Desain ULIN (WCAG AA Espresso & Krem):** Palet kanvas `#EFE3C8` / `#F3E9D2`, surface `#FAF5E8`, border `#D9C7A3`, teks & panel `#3B2314`, CTA `#6E421B` (hover `#543112`), mode gelap/terang, serta pratinjau multi-perangkat (Laptop, MacBook, Tablet, iPhone, Android).
- **Tata Kelola 6 Peran (RBAC Dinamis):** Warga, Petugas, Verifikator, Admin Instansi, Koordinator, dan Admin ULIN dengan menu sidebar menyesuaikan hak akses.
- **1 Instansi Utama & Gerbang Verifikasi:** Setiap permohonan menetapkan 1 instansi penanggung jawab utama serta instansi pendukung. Petugas mengunggah bukti (PDF/JPG/PNG) dan laporan hanya dapat ditutup setelah lolos verifikasi Verifikator.
- **Pusat Notifikasi 6 Peran, Peta Respons Samarinda & Audit Trail:** Notifikasi lintas peran live, sebaran 6 wilayah Kota Samarinda, statistik Donut SVG, empty state, skeleton loading, ekspor CSV (UTF-8 BOM), dan cetak PDF berita acara.
- **Autentikasi & Admin ULIN Panel:** Login email/username + sandi, Register akun baru, quick login demo Google/Facebook, serta panel admin untuk manajemen pengguna.
- **Asisten ULIN (Hybrid 9Router API):** Otomatis memakai API 9Router jika `NINEROUTER_API_KEY` diisi di `.env`, dan fallback otomatis ke rule engine jika kosong atau offline.

## Cara Menjalankan Lokal
```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve
```
Buka `http://127.0.0.1:8000/`.

## Akun Demo (Sandi: `ulin2026`)
| Peran | Nama | Username | Email |
|---|---|---|---|
| Warga | Dina Pratiwi | `dina` | `dina@ulin.samarinda.go.id` |
| Petugas | Arif Wibowo | `arif` | `arif@ulin.samarinda.go.id` |
| Verifikator | Rina Mahendra | `rina` | `rina@ulin.samarinda.go.id` |
| Admin Instansi | Bapak Satria | `satria` | `satria@ulin.samarinda.go.id` |
| Koordinator | Ibu Ratna | `ratna` | `ratna@ulin.samarinda.go.id` |
| Admin ULIN | Ibu Ratna | `admin` | `admin@ulin.samarinda.go.id` |

## Batas Kewenangan
ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.
