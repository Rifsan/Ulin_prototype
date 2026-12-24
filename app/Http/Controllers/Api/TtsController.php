<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Process\Process;

class TtsController extends Controller
{
    private const PRESETS = [
        ['id' => 'ono_anna', 'label' => 'Sari — Karakter Anime (Ono_anna · Qwen3-TTS)'],
        ['id' => 'teto_vibe', 'label' => 'Sari — Vibe Anime / Teto (Remaja)'],
        ['id' => 'remaja_ceria', 'label' => 'Sari — Remaja Ceria Kampus'],
        ['id' => 'tegas', 'label' => 'Sari — Tenang & Tegas (Waspada)'],
        ['id' => 'aksesibilitas', 'label' => 'Sari — Mode Aksesibilitas (Pelan)'],
    ];

    private const ALLOWED_PRESETS = ['ono_anna', 'teto_vibe', 'remaja_ceria', 'tegas', 'aksesibilitas'];

    private const ALLOWED_MOODS = [
        'idle', 'happy', 'wave', 'shy', 'angry', 'sad', 'thinking', 'listening', 'alert',
    ];

    public function status(): JsonResponse
    {
        $localUrl = (string) config('services.tts.local_url', 'http://127.0.0.1:8020/v1/tts');
        $localGpuReady = $this->checkLocalGpuHealth($localUrl);
        $scriptPath = base_path('scripts/tts-synthesize.py');
        $fallbackReady = is_file($scriptPath);

        return response()->json([
            'ok' => true,
            'activeEngine' => $localGpuReady ? 'local-gpu' : 'edge-neural-fallback',
            'localGpuReady' => $localGpuReady,
            'fallbackReady' => $fallbackReady,
            'localUrl' => $localUrl,
            'defaultPreset' => $this->sanitizePreset((string) config('services.tts.default_preset', 'ono_anna')),
            'presets' => self::PRESETS,
        ]);
    }

    public function synthesize(Request $request): Response
    {
        $validated = $request->validate([
            'text' => ['required', 'string', 'max:400'],
            'preset' => ['nullable', 'string'],
            'mood' => ['nullable', 'string'],
        ]);

        $clean = $this->cleanText($validated['text']);
        if ($clean === '') {
            return response()->json(['ok' => false, 'error' => 'Teks suara kosong setelah dibersihkan.'], 422);
        }

        $preset = $this->sanitizePreset((string) ($validated['preset'] ?? config('services.tts.default_preset', 'ono_anna')));
        $mood = $this->sanitizeMood((string) ($validated['mood'] ?? 'idle'));
        $cacheEnabled = (bool) config('services.tts.cache_enabled', true);

        $cacheDir = storage_path('app/tts-cache');
        if ($cacheEnabled && !is_dir($cacheDir)) {
            @mkdir($cacheDir, 0775, true);
        }

        $hash = hash('sha256', "{$preset}|{$mood}|{$clean}");
        $mp3Path = "{$cacheDir}/{$hash}.mp3";
        $wavPath = "{$cacheDir}/{$hash}.wav";

        if ($cacheEnabled) {
            if (is_file($mp3Path) && filesize($mp3Path) > 1024) {
                return response()->file($mp3Path, [
                    'Content-Type' => 'audio/mpeg',
                    'Cache-Control' => 'private, max-age=3600',
                    'X-ULIN-TTS-Cache' => 'HIT',
                    'X-ULIN-TTS-Preset' => $preset,
                ]);
            }
            if (is_file($wavPath) && filesize($wavPath) > 1024) {
                return response()->file($wavPath, [
                    'Content-Type' => 'audio/wav',
                    'Cache-Control' => 'private, max-age=3600',
                    'X-ULIN-TTS-Cache' => 'HIT',
                    'X-ULIN-TTS-Preset' => $preset,
                ]);
            }
        }

        // Step A: Prioritaskan server GPU lokal RTX 3080 (Qwen3-TTS / Chatterbox / F5-TTS Indo)
        $localUrl = trim((string) config('services.tts.local_url', 'http://127.0.0.1:8020/v1/tts'));
        $timeout = max(5, (int) config('services.tts.timeout', 20));
        if ($localUrl !== '') {
            $gpuResponse = $this->tryLocalGpuServer($localUrl, $clean, $preset, $mood, $timeout, $cacheEnabled, $mp3Path, $wavPath);
            if ($gpuResponse !== null) {
                return $gpuResponse;
            }
        }

        // Step B: Fallback cepat Edge-TTS Neural Python (0 GB VRAM)
        $scriptPath = base_path('scripts/tts-synthesize.py');
        if (!is_file($scriptPath)) {
            return response()->json(['ok' => false, 'error' => 'Skrip sintesis TTS fallback tidak ditemukan.'], 503);
        }

        $targetPath = $cacheEnabled
            ? $mp3Path
            : rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . "ulin-tts-{$hash}.mp3";

        $ok = $this->runPythonFallback($scriptPath, $clean, $preset, $mood, $targetPath, $timeout);
        if (!$ok || !is_file($targetPath) || filesize($targetPath) <= 1024) {
            if (!$cacheEnabled && is_file($targetPath)) {
                @unlink($targetPath);
            }
            return response()->json([
                'ok' => false,
                'error' => 'Layanan suara neural sementara tidak tersedia. Browser akan memakai fallback lokal.',
            ], 503);
        }

        $bytes = file_get_contents($targetPath);
        if (!$cacheEnabled) {
            @unlink($targetPath);
        }

        if ($bytes === false || strlen($bytes) <= 1024) {
            return response()->json(['ok' => false, 'error' => 'Gagal membaca hasil audio TTS.'], 503);
        }

        return response($bytes, 200, [
            'Content-Type' => 'audio/mpeg',
            'Content-Length' => (string) strlen($bytes),
            'Cache-Control' => 'private, max-age=3600',
            'X-ULIN-TTS-Engine' => 'edge-neural-fallback',
            'X-ULIN-TTS-Cache' => 'MISS',
            'X-ULIN-TTS-Preset' => $preset,
        ]);
    }

    private function checkLocalGpuHealth(string $localUrl): bool
    {
        $healthUrl = preg_replace('#/v1/tts/?$#', '/health', rtrim($localUrl, '/'));
        if (!$healthUrl || $healthUrl === $localUrl) {
            $parsed = parse_url($localUrl);
            if (!isset($parsed['scheme'], $parsed['host'])) {
                return false;
            }
            $port = isset($parsed['port']) ? ":{$parsed['port']}" : '';
            $healthUrl = "{$parsed['scheme']}://{$parsed['host']}{$port}/health";
        }

        try {
            $resp = Http::connectTimeout(0.6)->timeout(1.0)->get($healthUrl);
            return $resp->successful();
        } catch (\Throwable) {
            return false;
        }
    }

    private function tryLocalGpuServer(
        string $localUrl,
        string $text,
        string $preset,
        string $mood,
        int $timeout,
        bool $cacheEnabled,
        string $mp3Path,
        string $wavPath
    ): ?Response {
        try {
            $resp = Http::connectTimeout(1.5)
                ->timeout($timeout)
                ->post($localUrl, [
                    'text' => $text,
                    'preset' => $preset,
                    'mood' => $mood,
                ]);

            if (!$resp->successful()) {
                return null;
            }

            $contentType = strtolower((string) $resp->header('Content-Type', ''));
            $body = $resp->body();
            if (!str_starts_with($contentType, 'audio/') || strlen($body) <= 1024) {
                return null;
            }

            $isWav = str_contains($contentType, 'wav');
            $mime = $isWav ? 'audio/wav' : 'audio/mpeg';
            if ($cacheEnabled) {
                file_put_contents($isWav ? $wavPath : $mp3Path, $body);
            }

            return response($body, 200, [
                'Content-Type' => $mime,
                'Content-Length' => (string) strlen($body),
                'Cache-Control' => 'private, max-age=3600',
                'X-ULIN-TTS-Engine' => 'local-gpu',
                'X-ULIN-TTS-Cache' => 'MISS',
                'X-ULIN-TTS-Preset' => $preset,
            ]);
        } catch (\Throwable) {
            return null;
        }
    }

    private function runPythonFallback(
        string $scriptPath,
        string $text,
        string $preset,
        string $mood,
        string $outPath,
        int $timeout
    ): bool {
        $candidates = array_values(array_unique(array_filter([
            trim((string) config('services.tts.python_bin', '')),
            'python',
            'py',
        ])));

        $env = [];
        foreach (['SystemRoot', 'WINDIR', 'COMSPEC', 'PATHEXT', 'PATH', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'HOMEDRIVE', 'HOMEPATH', 'PROGRAMDATA'] as $key) {
            $val = getenv($key);
            if ($val !== false && $val !== '') {
                $env[$key] = $val;
            }
        }

        foreach ($candidates as $bin) {
            try {
                $process = new Process([
                    $bin,
                    $scriptPath,
                    '--text', $text,
                    '--preset', $preset,
                    '--mood', $mood,
                    '--out', $outPath,
                ], base_path(), $env ?: null);
                $process->setTimeout($timeout);
                $process->run();

                if ($process->isSuccessful() && is_file($outPath) && filesize($outPath) > 1024) {
                    return true;
                }

                Log::warning('TTS fallback python failed', [
                    'bin' => $bin,
                    'exit' => $process->getExitCode(),
                    'stderr' => trim($process->getErrorOutput()),
                ]);
            } catch (\Throwable $e) {
                Log::warning('TTS fallback process error', [
                    'bin' => $bin,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return false;
    }

    private function cleanText(string $raw): string
    {
        $text = str_replace(['**', '*', '`', '•'], '', $raw);
        $text = preg_replace('/\s+/u', ' ', $text) ?? $text;
        $text = trim($text);
        if (mb_strlen($text) > 320) {
            $text = mb_substr($text, 0, 320);
        }
        return $text;
    }

    private function sanitizePreset(string $preset): string
    {
        return in_array($preset, self::ALLOWED_PRESETS, true) ? $preset : 'ono_anna';
    }

    private function sanitizeMood(string $mood): string
    {
        return in_array($mood, self::ALLOWED_MOODS, true) ? $mood : 'idle';
    }
}
