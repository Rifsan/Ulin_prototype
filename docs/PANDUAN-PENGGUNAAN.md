# Panduan Penggunaan & Deployment ULIN

## 1. Menjalankan Secara Lokal (Full Laravel 13 + SQLite)
1. Pastikan PHP 8.3+ (dengan ekstensi `pdo_sqlite`) dan Composer terpasang.
2. Jalankan:
   ```bash
   composer install
   cp .env.example .env
   php artisan key:generate
   touch database/database.sqlite
   php artisan migrate:fresh --seed
   php artisan serve
   ```
3. Buka `http://127.0.0.1:8000/`.

## 2. Build Versi Statis (Hybrid `localStorage`)
Untuk hosting statis gratis (GitHub Pages, Vercel, Netlify):
```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-static.ps1
```
Folder `dist/` berisi seluruh halaman, CSS, JS, avatar 2D, Mode Disabilitas, dan aset gambar. Saat dijalankan tanpa backend `/api`, `public/js/ulin-local-api.js` aktif otomatis sehingga seluruh alur 6 peran, pengajuan, transisi, chatbox, stok logistik, dan ekspor CSV tetap bekerja penuh.

## 3. Mengaktifkan GitHub Pages
1. Ubah visibilitas repository menjadi **Public** (Settings -> General -> Danger Zone).
2. Buka **Settings -> Pages**, pilih Source: **GitHub Actions**.
3. Workflow `.github/workflows/deploy-pages.yml` akan otomatis membangun dan memublikasikan aplikasi setiap ada push ke branch `main`.

## 4. Deploy Full Laravel dengan Docker
Tersedia `Dockerfile` dan `docker/start.sh` yang menjalankan migrasi & seed awal otomatis ke SQLite pada platform seperti Render, Railway, atau Fly.io.

## 5. Keamanan Repository Publik
- Jangan pernah meng-commit `.env`, API key (seperti `NINEROUTER_API_KEY`), password demo, NIM, atau data pribadi anggota.
- Gunakan `.env.example` sebagai acuan variabel lingkungan opsional.
