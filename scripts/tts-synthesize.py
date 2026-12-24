#!/usr/bin/env python3
"""ULIN Sari Neural TTS Fallback Synthesizer (Edge-TTS id-ID-GadisNeural).

Dipanggil secara aman oleh Laravel TtsController menggunakan Symfony Process
(array args tanpa shell) ketika server GPU lokal RTX 3080 belum aktif.
"""
import argparse
import asyncio
import os
import sys

import edge_tts

VOICE_ID = "id-ID-GadisNeural"

PRESET_PROFILES = {
    "ono_anna": ("+6%", "+7Hz"),
    "teto_vibe": ("+7%", "+7Hz"),
    "remaja_ceria": ("+5%", "+5Hz"),
    "tegas": ("+3%", "-3Hz"),
    "aksesibilitas": ("-10%", "-1Hz"),
}

MOOD_OVERRIDES = {
    "ono_anna": {
        "alert": ("+5%", "+2Hz"),
        "angry": ("+5%", "+2Hz"),
        "happy": ("+7%", "+9Hz"),
        "wave": ("+7%", "+9Hz"),
        "sad": ("-2%", "-2Hz"),
    },
    "teto_vibe": {
        "alert": ("+6%", "+3Hz"),
        "angry": ("+6%", "+3Hz"),
        "happy": ("+8%", "+8Hz"),
        "wave": ("+8%", "+8Hz"),
        "sad": ("-2%", "-2Hz"),
    },
    "remaja_ceria": {
        "alert": ("+4%", "+1Hz"),
        "angry": ("+4%", "+1Hz"),
        "happy": ("+6%", "+6Hz"),
        "wave": ("+6%", "+6Hz"),
        "sad": ("-3%", "-2Hz"),
    },
}


def resolve_prosody(preset: str, mood: str) -> tuple[str, str]:
    base = PRESET_PROFILES.get(preset, PRESET_PROFILES["ono_anna"])
    return MOOD_OVERRIDES.get(preset, {}).get(mood, base)


async def synthesize(text: str, out_path: str, rate: str, pitch: str) -> int:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    tmp_path = f"{out_path}.part"
    try:
        comm = edge_tts.Communicate(text=text, voice=VOICE_ID, rate=rate, pitch=pitch)
        await comm.save(tmp_path)
        size = os.path.getsize(tmp_path) if os.path.exists(tmp_path) else 0
        if size <= 1024:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            raise RuntimeError(f"Output audio terlalu kecil ({size} bytes)")
        os.replace(tmp_path, out_path)
        return size
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description="ULIN Sari Edge-TTS synthesizer")
    parser.add_argument("--text", required=True, help="Teks Bahasa Indonesia yang akan dibacakan")
    parser.add_argument("--preset", default="ono_anna", choices=list(PRESET_PROFILES.keys()))
    parser.add_argument("--mood", default="idle")
    parser.add_argument("--out", required=True, help="Path file MP3 output")
    args = parser.parse_args()

    text = " ".join(args.text.split()).strip()
    if not text:
        print("ERR: teks kosong", file=sys.stderr)
        return 2

    rate, pitch = resolve_prosody(args.preset, args.mood)
    try:
        size = asyncio.run(synthesize(text, args.out, rate, pitch))
        print(f"OK {size} bytes [{VOICE_ID} preset={args.preset} mood={args.mood} rate={rate} pitch={pitch}]")
        return 0
    except Exception as exc:
        print(f"ERR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
