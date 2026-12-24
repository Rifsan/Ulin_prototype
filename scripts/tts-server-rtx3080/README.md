# Server AI & Suara Lokal ULIN (`Ono_anna` · Qwen3-TTS) — PC Multimedia Kampus (RTX 3080 8 GB, RAM 32 GB)

Paket ini menjalankan **otak LLM lokal (Ollama)** dan **suara karakter anime Sari (`Ono_anna` dari Qwen3-TTS)** 100% offline di PC multimedia kampus. File sampel target **`voices/ref_sari_ono_anna.mp3` (208 KB, 10,30 dtk)** dan transkripnya **`voices/ref_sari_ono_anna.txt`** sudah dibundel langsung di dalam repositori ini.

## Rekomendasi Pembagian VRAM (Total 8 GB)

| Paket | LLM (Ollama) | TTS Lokal (`ULIN_TTS_BACKEND`) | Model Hugging Face | Estimasi VRAM |
| --- | --- | --- | --- | --- |
| **A (Default · Sama Persis dgn Sampel)** | `qwen3:4b-instruct` (~2.5 GB) | `qwen3_ono_anna` | `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice` (`Ono_Anna`) | ~6.3 GB |
| **B (Hemat VRAM · Bareng Qwen 7B)** | `qwen2.5:7b-instruct-q4_K_M` (~4.7 GB) | `qwen3_ono_anna_lite` | `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` (`Ono_Anna`) | ~6.5 GB |
| **C (Zero-Shot Cloning Aira/Teto)** | `qwen3:4b-instruct` (~2.5 GB) | `chatterbox_indo` | `grandhigh/Chatterbox-TTS-Indonesian` | ~6.0 GB |
| **D (Zero-Shot Indo Cepat)** | `qwen2.5:3b` (~1.9 GB) | `f5_indo` | `Eempostor/F5-TTS-INDO-FINETUNE-V2` | ~5.9 GB |

> **Catatan:** Bobot model Hugging Face (~3.4 GB untuk `1.7B-CustomVoice` / ~1.2 GB untuk `0.6B-CustomVoice`) **tidak** disimpan di repo Git maupun ZIP — otomatis terunduh sekali ke cache lokal saat `server.py` pertama kali dijalankan.

## Langkah Setup Cepat untuk Programmer Backend

```powershell
# 1. Tarik perubahan terbaru dari repo privat
git pull origin main

# 2. Masuk ke folder server TTS & buat virtual environment
cd scripts\tts-server-rtx3080
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124
pip install qwen-tts

# 3. Jalankan (otomatis mengecek Ollama + menyalakan API http://127.0.0.1:8020/v1/tts)
.\start-campus-ai.ps1 -Backend qwen3_ono_anna -OllamaModel qwen3:4b-instruct

# Atau versi hemat VRAM bareng Ollama 7B:
# .\start-campus-ai.ps1 -Backend qwen3_ono_anna_lite -OllamaModel qwen2.5:7b-instruct-q4_K_M
```

## Kloning Suara Kustom (Opsional)

Jika ingin mengganti ke klip suara Aira / Kasane Teto asli (5–10 detik bersih tanpa musik latar):

1. Letakkan file audio bersih sebagai `voices/ref_sari.wav`.
2. Tulis transkrip kalimatnya di `voices/ref_sari.txt`.
3. Jalankan `.\start-campus-ai.ps1 -Backend chatterbox_indo -OllamaModel qwen3:4b-instruct`.

*(Jika `voices/ref_sari.wav` tidak ada, backend kloning otomatis memakai `voices/ref_sari_ono_anna.mp3` yang sudah tersedia di repo.)*

## Integrasi Otomatis ke Laravel

1. `POST /api/chat`: `9Router` (jika `NINEROUTER_API_KEY` terisi) -> `Ollama lokal` (`OLLAMA_ENABLED=true`) -> rule engine SQLite.
2. `POST /api/tts`: `server.py` GPU lokal (`http://127.0.0.1:8020/v1/tts`) -> fallback cepat `scripts/tts-synthesize.py` (Edge-TTS Neural, 0 GB VRAM) -> browser `speechSynthesis`.
3. `GET /api/tts/status`: dipakai panel **Admin ULIN** untuk memantau mesin aktif (`local-gpu` vs `edge-neural-fallback`) dan memilih preset (`ono_anna` sebagai default).
