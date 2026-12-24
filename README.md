# ULIN - Sistem Layanan Darurat Publik (Kota Samarinda)

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** B - Organizational Management & Governance

**Tim:** Tim ULIN Samarinda

**Perguruan Tinggi:** Politeknik Negeri Samarinda (lengkapi sebelum pengumpulan resmi)

**Status proyek:** Siap dinilai (staging lokal & siap deploy)

---

## 1. Ringkasan Proyek

ULIN adalah aplikasi web tata kelola layanan dan bantuan darurat publik untuk konteks Kota Samarinda yang menyatukan pengajuan warga, verifikasi kelengkapan, persetujuan berjenjang lintas instansi, pelacakan status terbuka, dan penutupan berbasis bukti. Aplikasi ini menjawab masalah laporan darurat yang tersebar, tidak jelas penanggung jawab utamanya, dan sulit dipantau oleh masyarakat maupun koordinator.

Untuk memastikan inklusivitas bagi seluruh lapisan masyarakat, ULIN dilengkapi **Mode Disabilitas** dengan 4 profil preset sekali klik (Low Vision/Tunanetra WCAG AAA, Motorik & Lansia, Ramah Disleksia, dan Tunarungu), pembaca layar suara (`id-ID`), dikte suara pada formulir pengajuan dan asisten, pintasan keyboard penuh, serta **Asisten ULIN** beravatar 2D interaktif.

> **Batas Kewenangan:** ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.

---

## 2. Kategori Studi Kasus

- **A. Business & Enterprise Digitalization:** digitalisasi proses bisnis, produk, transaksi, dan persediaan.
- **B. Organizational Management & Governance:** pengajuan layanan, persetujuan, dan pemantauan administrasi organisasi.
- **C. Collaborative Digital Enterprise Platform:** manajemen proyek, kolaborasi, pembagian tugas, dan ringkasan aktivitas.

**Kategori terpilih:** **Kategori B (Organizational Management & Governance)** karena ULIN berfokus pada tata kelola pengajuan layanan darurat publik, penetapan tepat **1 instansi penanggung jawab utama** beserta instansi pendukung, alur persetujuan berjenjang 6 peran, gerbang verifikasi bukti sebelum penutupan laporan, serta Audit Trail transparan berzona waktu WITA.

---

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi RBAC dinamis & Multi-Perangkat | Semua 6 peran | Menu sidebar menyesuaikan hak akses peran; mendukung mode Terang/Gelap (logo & favicon adaptif) serta pratinjau Laptop, MacBook, Tablet, iPhone, dan Android. |
| 2 | Pencarian, Filter & Pelacakan 6 Tahap | Semua 6 peran | Pencarian kode tiket (mis. `ULIN-0151`), filter status/urgensi, progres 6 tahap, empty state, skeleton loading, statistik Donut SVG, dan ekspor CSV (UTF-8 BOM). |
| 3 | Pengajuan & Skoring Urgensi Otomatis | Warga, Koordinator, Admin ULIN | Formulir dengan 1 instansi utama + instansi pendukung, batas pemenuhan, validasi real-time, disabled submit, dan perhitungan skor urgensi serta SLA otomatis. |
| 4 | Persetujuan Berjenjang & Gerbang Verifikasi | Verifikator, Admin Instansi, Koordinator, Petugas | Verifikasi kelengkapan -> Persetujuan Tk. 1 Admin Instansi -> Keputusan Koordinator -> Unggah bukti PDF/JPG/PNG -> Verifikasi bukti sebelum ditutup. Pengurangan stok logistik atomik bersyarat (`WHERE stock >= qty`). |
| 5 | Pusat Notifikasi 6 Peran & Peta Respons Samarinda | Semua 6 peran | Halaman notifikasi penuh lintas 6 peran, peta interaktif 6 wilayah Samarinda, dan Audit Trail lengkap dengan penyamaran identitas pelapor untuk tampilan warga. |
| 6 | Mode Disabilitas Lengkap (`Alt+A`) | Semua 6 peran | 4 preset 1-klik (Low Vision/Tunanetra WCAG AAA, Motorik & Lansia, Ramah Disleksia + Reading Guide, Tunarungu + transkrip visual), kontrol individual, TTS `id-ID`, dikte mikrofon, dan pintasan `Alt+1..6`, `Alt+R`, `Alt+S`. |
| 7 | Asisten ULIN Avatar 2D Interaktif | Semua 6 peran | Avatar 2D full-rigged native SVG/JS (pelacakan kursor, kedipan organik, lip-sync bicara, pose berpikir/waspada/menyapa) dengan hybrid API 9Router dan fallback lokal otomatis. |
| 8 | Autentikasi, Register & Admin ULIN Panel | Admin ULIN, Koordinator | Login email/username + sandi, registrasi akun baru, quick login demo Google/Facebook, serta manajemen pengguna 6 peran. |

---

## 4. Teknologi yang Digunakan

- **Frontend:** 100% Native **HTML5, Pure CSS3, dan Vanilla JavaScript** (Laravel Blade) tanpa Vue, React, Vite, atau library JS eksternal.
- **Tipografi & Aksesibilitas:** Google Fonts (`DM Serif Display`, `Plus Jakarta Sans`) dengan fallback lokal, ikon SVG inline murni, ARIA landmarks, `aria-live="polite"`, Web Speech API (`speechSynthesis` & `SpeechRecognition` `id-ID`).
- **Backend & Sumber Data:** **Laravel 13** (PHP 8.3) + **SQLite** REST API (disertai **Hybrid Static Fallback** berbasis `localStorage` di `public/js/ulin-local-api.js` agar demo statis tetap fungsional penuh di GitHub Pages/Vercel tanpa server PHP).
- **Kemasan Deploy:** `Dockerfile` + `docker/start.sh` (deploy full Laravel) dan `scripts/build-static.ps1` + `.github/workflows/deploy-pages.yml` (deploy statis GitHub Pages).

---

## 5. Alur Pengguna

1. **Beranda Publik & Masuk:** Juri atau warga membuka Beranda Publik (`Siaga Saat Dibutuhkan.`), memilih **Lihat Demo** atau **Get Started** untuk masuk memakai salah satu tombol *Isi akun demo*.
2. **Pengajuan (Warga):** Isi judul, pilih **1 instansi penanggung jawab utama**, instansi pendukung, lokasi Samarinda, prioritas, dan rincian kebutuhan. Tombol kirim aktif otomatis setelah validasi terpenuhi dan menerbitkan tiket `ULIN-XXXX`.
3. **Verifikasi Kelengkapan (Verifikator):** Periksa pengajuan baru di menu **Persetujuan** lalu teruskan ke Admin Instansi (atau minta revisi/tolak dengan catatan minimal 8 karakter).
4. **Persetujuan Tk. 1 (Admin Instansi):** Pastikan kesiapan sumber daya & stok posko lalu teruskan ke Koordinator.
5. **Keputusan Akhir (Koordinator):** Tetapkan **Setujui & Tugaskan** (stok logistik berkurang otomatis), **Minta revisi**, atau **Tolak**.
6. **Tindak Lanjut & Gerbang Verifikasi (Petugas -> Verifikator):** Petugas mengunggah bukti (PDF/JPG/PNG); laporan hanya dapat ditutup menjadi **Selesai** setelah **Verifikator** memverifikasi bukti tersebut.
7. **Pelacakan, Audit Trail & Notifikasi:** Semua perubahan tercatat kronologis (WITA) dan dapat diekspor ke CSV atau dicetak sebagai PDF berita acara.

---

## 6. Menjalankan Karya

### Opsi A — Mode Full Laravel 13 (Lokal)
Persyaratan: PHP 8.3+, Composer, ekstensi SQLite.

```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve
```

Buka `http://127.0.0.1:8000/`.

### Opsi B — Build Statis (Tanpa PHP, Hybrid `localStorage`)
```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-static.ps1
```
Hasil berada di folder `dist/` dan siap di-deploy ke GitHub Pages, Vercel, atau Netlify.

### Opsi C — Docker (Full Laravel)
```bash
docker build -t ulin-app .
docker run -p 8000:8000 ulin-app
```

---

## 7. Pengujian Fungsional

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| Buka menu utama | Halaman tujuan tampil sesuai hak akses RBAC 6 peran | Semua 8 menu & halaman Notifikasi tampil akurat | Lulus |
| Coba fitur utama (Pengajuan -> Selesai) | Tiket `ULIN-XXXX` melewati 6 tahap & gerbang verifikasi bukti | API Laravel & Mode Demo Lokal memproses penuh | Lulus |
| Mode Disabilitas 4 Preset | Kontras AAA >= 7:1, target >= 50px, Disleksia & Reading Guide, Banner Tunarungu | 17/17 cek CDP & audit browser lulus, 0 console error | Lulus |
| Navigasi papan ketik | Fokus terlihat, `Alt+A/R/S/1..6`, `Escape`, focus trap | Seluruh pintasan & announcer ARIA berfungsi | Lulus |
| Tampilan mobile (390px / 412px) | Antarmuka responsif tanpa overflow horizontal | Tidak ada overflow horizontal pada desktop & mobile | Lulus |

---

## 8. Tautan Karya

- **Website yang sudah di-deploy:** *(lengkapi setelah deployment publik aktif)*
- **Repository source code:** `https://github.com/Rifsan/resiligov-axis2026` *(ubah visibilitas ke Public sebelum masa penjurian 26–27 Desember 2026)*
- **Video demo (maksimal 3 menit):** *(lihat naskah di [docs/NASKAH-VIDEO-DEMO-3MENIT.md](docs/NASKAH-VIDEO-DEMO-3MENIT.md))*
- **Dokumen ringkasan PDF (3 sampai 5 halaman):** [docs/ULIN-Ringkasan-Karya-AXIS2026.pdf](docs/ULIN-Ringasan-Karya-AXIS2026.pdf)

---

## 9. Akun Demonstrasi untuk Juri

Tersedia 6 peran akun demonstrasi (`Warga`, `Petugas`, `Verifikator`, `Admin Instansi`, `Koordinator`, dan `Admin ULIN`). Untuk menjaga keamanan repositori publik, **kata sandi akun demo tidak dicantumkan di README ini**.

Kredensial lengkap dikirimkan melalui **kanal pengumpulan resmi panitia**, dan juri juga dapat langsung menggunakan **tombol peran demo otomatis** pada halaman **Masuk** maupun pemilih peran demo di utility bar bagian atas.

---

## 10. Tim Pengembang

- **Nama Tim:** Tim ULIN Samarinda
- **Anggota:** Rifsan (Ketua), Baits, Muhammad Iqbal Al-Hakim *(sesuaikan nama lengkap sesuai kesepakatan tim sebelum publikasi; NIM dan kontak pribadi disampaikan hanya pada formulir resmi panitia).*

---

## 11. Lisensi dan Atribusi

- **Kode sumber aplikasi:** Proyek orisinal tim untuk AXIS 2026 (dapat didistribusikan di bawah lisensi MIT).
- **Framework Backend:** Laravel Framework (MIT License).
- **Tipografi:** `DM Serif Display` dan `Plus Jakarta Sans` melalui Google Fonts (SIL Open Font License 1.1).
- **Grafis & Avatar:** Logo geometris ULIN, ilustrasi animasi 4-adegan, ikon UI, dan avatar interaktif 2D **Sari** dibuat secara orisinal dalam format SVG native oleh tim.
- **Aset Foto Demonstrasi:** Foto operasional dan contoh bukti (`public/images/*.jpg`) digunakan khusus untuk ilustrasi demonstrasi aplikasi.

---

**AXIS 2026**
*Where Innovation Meets Web Technology.*
