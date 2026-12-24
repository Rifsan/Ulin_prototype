param(
  [ValidateSet('qwen3_ono_anna', 'qwen3_ono_anna_lite', 'qwen3_indo', 'chatterbox_indo', 'f5_indo')]
  [string]$Backend = 'qwen3_ono_anna',
  [string]$OllamaModel = 'qwen3:4b-instruct',
  [int]$TtsPort = 8020
)

$ErrorActionPreference = 'Stop'
$scriptDir = $PSScriptRoot
$venvPy = Join-Path $scriptDir '.venv\Scripts\python.exe'

Write-Host "=== ULIN Campus AI Launcher (RTX 3080 8 GB + RAM 32 GB) ===" -ForegroundColor Cyan
Write-Host "    Tip: Untuk memakai Ollama qwen2.5:7b-instruct-q4_K_M bersamaan, gunakan -Backend qwen3_ono_anna_lite" -ForegroundColor DarkGray

# 1. Pastikan Ollama aktif dan model siap
if (Get-Command ollama -ErrorAction SilentlyContinue) {
  Write-Host "[1/2] Memeriksa model Ollama: $OllamaModel ..." -ForegroundColor Yellow
  $list = (ollama list 2>$null | Out-String)
  if ($list -notmatch [regex]::Escape($OllamaModel.Split(':')[0])) {
    Write-Host "      Mengunduh $OllamaModel (sekali saja)..." -ForegroundColor Yellow
    ollama pull $OllamaModel
  } else {
    Write-Host "      Ollama siap." -ForegroundColor Green
  }
} else {
  Write-Host "[1/2] PERINGATAN: ollama tidak ditemukan di PATH. Pasang dari https://ollama.com/download" -ForegroundColor Red
}

# 2. Jalankan server TTS lokal
$pyExe = if (Test-Path $venvPy) { $venvPy } else { 'python' }
$env:ULIN_TTS_BACKEND = $Backend
$env:ULIN_TTS_DEVICE = 'cuda'
$env:ULIN_TTS_HOST = '127.0.0.1'
$env:ULIN_TTS_PORT = "$TtsPort"

Write-Host "[2/2] Menjalankan server TTS lokal ($Backend) di http://127.0.0.1:$TtsPort ..." -ForegroundColor Green
Write-Host "      Pastikan .env Laravel memiliki:" -ForegroundColor Gray
Write-Host "      OLLAMA_ENABLED=true" -ForegroundColor Gray
Write-Host "      OLLAMA_MODEL=$OllamaModel" -ForegroundColor Gray
Write-Host "      TTS_LOCAL_URL=http://127.0.0.1:$TtsPort/v1/tts" -ForegroundColor Gray
Write-Host "      TTS_DEFAULT_PRESET=ono_anna" -ForegroundColor Gray

& $pyExe (Join-Path $scriptDir 'server.py')
