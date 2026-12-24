#!/usr/bin/env python3
"""ULIN Campus RTX 3080 (8 GB VRAM) Local Neural TTS & Voice Cloning Server.

Endpoint:
  GET  /health  -> status engine, backend aktif, VRAM/GPU, keberadaan klip referensi
  POST /v1/tts  -> { text, preset, mood } -> audio/mpeg (192k) atau audio/wav

Backend (pilih lewat env ULIN_TTS_BACKEND):
  - qwen3_ono_anna      (default, ~3.8 GB VRAM) -> Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice (speaker Ono_Anna, sama persis dengan ref_sari_ono_anna.mp3)
  - qwen3_ono_anna_lite (~1.8 GB VRAM)          -> Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice (speaker Ono_Anna, ideal bareng Ollama qwen2.5:7b)
  - qwen3_indo          (~1.8 GB VRAM)          -> alkhrzmy/qwen3-tts-0.6b-indonesian
  - chatterbox_indo     (~3.5 GB VRAM)          -> grandhigh/Chatterbox-TTS-Indonesian (zero-shot cloning dari ref_sari.wav / ref_sari_ono_anna.mp3)
  - f5_indo             (~4.0 GB VRAM)          -> Eempostor/F5-TTS-INDO-FINETUNE-V2
"""
import io
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
VOICES_DIR = BASE_DIR / "voices"
REF_WAV = VOICES_DIR / "ref_sari.wav"
REF_TXT = VOICES_DIR / "ref_sari.txt"
REF_ONO_MP3 = VOICES_DIR / "ref_sari_ono_anna.mp3"
REF_ONO_TXT = VOICES_DIR / "ref_sari_ono_anna.txt"

BACKEND = os.getenv("ULIN_TTS_BACKEND", "qwen3_ono_anna").strip().lower()
DEVICE = os.getenv("ULIN_TTS_DEVICE", "cuda").strip().lower()
FFMPEG_BIN = shutil.which("ffmpeg")

app = FastAPI(title="ULIN Sari Local TTS Server (RTX 3080)", version="1.1.0")

_state = {
    "model": None,
    "loaded_backend": None,
    "speaker_name": None,
    "sample_rate": 24000,
    "load_error": None,
}


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=400)
    preset: str = "ono_anna"
    mood: str = "idle"


def get_device() -> str:
    try:
        import torch

        if DEVICE == "cuda" and torch.cuda.is_available():
            return "cuda"
        return "cpu"
    except Exception:
        return "cpu"


def resolve_ref_audio() -> tuple[Optional[str], str]:
    if REF_WAV.is_file():
        txt = REF_TXT.read_text(encoding="utf-8").strip() if REF_TXT.is_file() else ""
        return str(REF_WAV), txt
    if REF_ONO_MP3.is_file():
        txt = REF_ONO_TXT.read_text(encoding="utf-8").strip() if REF_ONO_TXT.is_file() else ""
        return str(REF_ONO_MP3), txt
    return None, ""


def resolve_speaker(model, target: str = "Ono_Anna") -> str:
    if _state["speaker_name"]:
        return _state["speaker_name"]
    try:
        if hasattr(model, "get_supported_speakers"):
            speakers = model.get_supported_speakers() or []
            for sp in speakers:
                if str(sp).strip().lower() == target.lower():
                    _state["speaker_name"] = str(sp)
                    return _state["speaker_name"]
    except Exception:
        pass
    _state["speaker_name"] = target
    return target


def build_instruct(preset: str, mood: str) -> str:
    if preset == "aksesibilitas":
        return "Slow, clear, calm, and warm young Indonesian woman voice, easy to follow for accessibility."
    if preset == "tegas" or mood in ("alert", "angry"):
        return "Calm, clear, firm, and reassuring young anime girl voice, steady emergency dispatch tone."
    if preset == "remaja_ceria":
        return "Cheerful, friendly 19-year-old college girl voice, clear, warm, and conversational."
    if mood in ("happy", "wave"):
        return "Playful, lively, cute teenage anime girl, very cheerful and warm expressive voice."
    if mood == "sad":
        return "Gentle, empathetic, soft-spoken teenage anime girl voice, caring and calm."
    return "Playful, lively, cute teenage anime girl, bright expressive voice, enthusiastic and warm."


def load_model():
    if _state["model"] is not None:
        return _state["model"]

    dev = get_device()
    try:
        if BACKEND in ("qwen3_ono_anna", "qwen3_ono_anna_lite"):
            import torch
            from qwen_tts import Qwen3TTSModel

            default_repo = (
                "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
                if BACKEND == "qwen3_ono_anna_lite"
                else "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
            )
            repo = os.getenv("ULIN_QWEN_CUSTOM_MODEL", default_repo)
            kwargs = {}
            if dev == "cuda":
                kwargs["device_map"] = "cuda:0"
                kwargs["dtype"] = torch.bfloat16
            else:
                kwargs["device_map"] = "cpu"
                kwargs["dtype"] = torch.float32

            model = Qwen3TTSModel.from_pretrained(repo, **kwargs)
            _state["model"] = model
            _state["loaded_backend"] = f"{BACKEND}:{repo}"
            resolve_speaker(model, "Ono_Anna")
            return model

        if BACKEND == "qwen3_indo":
            from qwen_tts import Qwen3TTSModel

            repo = os.getenv("ULIN_QWEN_MODEL", "alkhrzmy/qwen3-tts-0.6b-indonesian")
            model = Qwen3TTSModel.from_pretrained(repo)
            _state["model"] = model
            _state["loaded_backend"] = f"qwen3_indo:{repo}"
            return model

        if BACKEND == "chatterbox_indo":
            from chatterbox.tts import ChatterboxTTS
            from huggingface_hub import hf_hub_download
            from safetensors.torch import load_file

            repo = os.getenv("ULIN_CHATTERBOX_MODEL", "grandhigh/Chatterbox-TTS-Indonesian")
            ckpt = hf_hub_download(repo_id=repo, filename="t3_cfg.safetensors")
            model = ChatterboxTTS.from_pretrained(device=dev)
            model.t3.load_state_dict(load_file(ckpt, device=dev), strict=False)
            _state["model"] = model
            _state["loaded_backend"] = f"chatterbox_indo:{repo}"
            return model

        if BACKEND == "f5_indo":
            from f5_tts.api import F5TTS
            from huggingface_hub import hf_hub_download

            repo = os.getenv("ULIN_F5_MODEL", "Eempostor/F5-TTS-INDO-FINETUNE-V2")
            ckpt = hf_hub_download(repo_id=repo, filename=os.getenv("ULIN_F5_CKPT", "model_last.pt"))
            vocab = hf_hub_download(repo_id=repo, filename=os.getenv("ULIN_F5_VOCAB", "vocab.txt"))
            model = F5TTS(ckpt_file=ckpt, vocab_file=vocab, device=dev)
            _state["model"] = model
            _state["loaded_backend"] = f"f5_indo:{repo}"
            return model

        raise RuntimeError(f"ULIN_TTS_BACKEND tidak dikenal: {BACKEND}")
    except Exception as exc:
        _state["load_error"] = str(exc)
        raise


def wav_bytes_to_response(wav_bytes: bytes) -> Response:
    if FFMPEG_BIN:
        with tempfile.TemporaryDirectory() as td:
            in_wav = Path(td) / "in.wav"
            out_mp3 = Path(td) / "out.mp3"
            in_wav.write_bytes(wav_bytes)
            proc = subprocess.run(
                [FFMPEG_BIN, "-y", "-i", str(in_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if proc.returncode == 0 and out_mp3.is_file() and out_mp3.stat().st_size > 1024:
                return Response(content=out_mp3.read_bytes(), media_type="audio/mpeg")
    return Response(content=wav_bytes, media_type="audio/wav")


def synthesize_wav(text: str, preset: str, mood: str) -> bytes:
    import soundfile as sf

    model = load_model()
    ref_audio_path, ref_text = resolve_ref_audio()

    if BACKEND in ("qwen3_ono_anna", "qwen3_ono_anna_lite"):
        speaker = resolve_speaker(model, "Ono_Anna")
        instruct = build_instruct(preset, mood)
        wavs, sr = model.generate_custom_voice(
            text=text,
            language="Auto",
            speaker=speaker,
            instruct=instruct,
        )
        buf = io.BytesIO()
        sf.write(buf, wavs[0], sr, format="WAV")
        return buf.getvalue()

    exaggeration = 0.72 if preset in ("ono_anna", "teto_vibe") else (0.62 if preset == "remaja_ceria" else 0.42)
    if mood in ("happy", "wave"):
        exaggeration = min(0.95, exaggeration + 0.12)
    elif mood == "sad" or preset == "aksesibilitas":
        exaggeration = max(0.30, exaggeration - 0.18)

    if BACKEND == "qwen3_indo":
        if ref_audio_path and hasattr(model, "generate_voice_clone"):
            wavs, sr = model.generate_voice_clone(
                text=text,
                language="auto",
                ref_audio=ref_audio_path,
                ref_text=ref_text,
            )
        else:
            wavs, sr = model.generate_custom_voice(
                text=text,
                language="auto",
                speaker="indonesian_speaker",
            )
        buf = io.BytesIO()
        sf.write(buf, wavs[0], sr, format="WAV")
        return buf.getvalue()

    if BACKEND == "chatterbox_indo":
        import torchaudio

        kwargs = {"exaggeration": exaggeration, "cfg_weight": 0.45}
        if ref_audio_path:
            kwargs["audio_prompt_path"] = ref_audio_path
        wav = model.generate(text, **kwargs)
        buf = io.BytesIO()
        torchaudio.save(buf, wav, model.sr, format="wav")
        return buf.getvalue()

    if BACKEND == "f5_indo":
        if not ref_audio_path:
            raise RuntimeError("Backend f5_indo membutuhkan file referensi voices/ref_sari.wav atau ref_sari_ono_anna.mp3")
        speed = 0.90 if preset == "aksesibilitas" else (1.06 if preset in ("ono_anna", "teto_vibe") else 1.0)
        wav, sr, _ = model.infer(
            ref_file=ref_audio_path,
            ref_text=ref_text,
            gen_text=text,
            speed=speed,
        )
        buf = io.BytesIO()
        sf.write(buf, wav, sr, format="WAV")
        return buf.getvalue()

    raise RuntimeError(f"Backend tidak didukung: {BACKEND}")


@app.get("/health")
def health():
    ref_audio_path, _ = resolve_ref_audio()
    return {
        "ok": True,
        "backend": BACKEND,
        "loadedBackend": _state["loaded_backend"],
        "speaker": _state["speaker_name"] or ("Ono_Anna" if BACKEND.startswith("qwen3_ono_anna") else None),
        "device": get_device(),
        "hasRefVoice": bool(ref_audio_path),
        "refAudio": ref_audio_path,
        "ffmpeg": bool(FFMPEG_BIN),
        "loadError": _state["load_error"],
    }


@app.post("/v1/tts")
def tts(req: TtsRequest):
    text = " ".join(req.text.split()).strip()
    if not text:
        raise HTTPException(status_code=422, detail="Teks tidak boleh kosong.")
    try:
        wav_bytes = synthesize_wav(text, req.preset, req.mood)
        return wav_bytes_to_response(wav_bytes)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"TTS GPU error: {exc}") from exc


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("ULIN_TTS_HOST", "127.0.0.1")
    port = int(os.getenv("ULIN_TTS_PORT", "8020"))
    uvicorn.run(app, host=host, port=port)
