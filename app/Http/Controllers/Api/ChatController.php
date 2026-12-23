<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Services\UrgencyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Asisten Siaga ResiliGov (Hybrid):
 * - Jika NINEROUTER_API_KEY diisi di .env, gunakan AI 9Router dengan konteks
 *   data live ResiliGov (tiket & stok posko, tetap hormati masking privasi).
 * - Jika belum diisi atau 9Router gagal/timeout, otomatis fallback ke rule engine.
 */
class ChatController extends Controller
{
    private const STATUS_LABELS = [
        'DIAJUKAN' => 'Diajukan', 'PERLU_REVISI' => 'Perlu Revisi',
        'PERSETUJUAN_L2' => 'Menunggu Persetujuan BPBD', 'DITUGASKAN' => 'Ditugaskan ke Petugas',
        'MENUNGGU_KONFIRMASI' => 'Menunggu Konfirmasi Warga', 'SELESAI' => 'Selesai Terkonfirmasi',
        'DITOLAK' => 'Ditolak',
    ];

    public function __invoke(Request $request): JsonResponse
    {
        $raw = trim((string) $request->input('message', ''));
        $role = (string) $request->input('activeRole', 'warga');

        if ($raw === '') {
            return response()->json([
                'reply' => 'Halo! Saya **Asisten Siaga ResiliGov**. Tanyakan status kode tiket (mis. `RGV-2026-002`), kondisi darurat paling kritis, stok logistik posko, atau ceritakan keluhanmu agar saya bantu arahkan ke layanan yang tepat.',
                'actions' => [
                    ['label' => 'Ringkasan Kritis', 'prompt' => 'Apa yang paling kritis sekarang?'],
                    ['label' => 'Cek Stok Posko', 'prompt' => 'Bagaimana kondisi stok logistik?'],
                    ['label' => 'Cara Mengajukan', 'prompt' => 'Bagaimana alur persetujuan di ResiliGov?'],
                ],
                'source' => config('services.nine_router.api_key') ? '9Router AI Ready' : 'ResiliGov Live Data Engine',
            ]);
        }

        // Jalur AI via 9Router (OpenAI-compatible) jika API key tersedia
        $apiKey = (string) config('services.nine_router.api_key', '');
        if ($apiKey !== '') {
            $aiResponse = $this->tryNineRouter($raw, $role, $apiKey);
            if ($aiResponse !== null) {
                return response()->json($aiResponse);
            }
        }

        // Fallback otomatis ke Rule Engine
        return response()->json($this->ruleBasedReply($raw, $role));
    }

    private function tryNineRouter(string $message, string $role, string $apiKey): ?array
    {
        $baseUrl = rtrim((string) config('services.nine_router.base_url', 'http://127.0.0.1:20128/v1'), '/');
        $model = (string) config('services.nine_router.model', 'tier-mid');
        $timeout = max(5, (int) config('services.nine_router.timeout', 25));

        $context = $this->buildLiveContext($message, $role);
        $systemPrompt = implode("\n", [
            'Kamu adalah Asisten Siaga ResiliGov, pusat kendali layanan darurat publik (AXIS 2026).',
            'Jawab dalam Bahasa Indonesia yang ringkas, jelas, empatik, dan mudah dibaca (gunakan bullet/tebal secukupnya).',
            'Gunakan HANYA data live ResiliGov di bawah untuk status tiket, stok, dan SLA. Jangan mengarang kode tiket atau angka stok.',
            'Jika pengguna melaporkan kondisi darurat, beri saran keselamatan cepat + rekomendasi kategori layanan (EVAKUASI/LOGISTIK/PEMULIHAN/SURAT).',
            'Jangan pernah membocorkan nama/nomor telepon asli pelapor yang disamarkan.',
            '',
            "=== PERAN AKTIF PENGGUNA: {$role} ===",
            $context,
        ]);

        try {
            $resp = Http::withToken($apiKey)
                ->timeout($timeout)
                ->acceptJson()
                ->post("{$baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $message],
                    ],
                    'temperature' => 0.3,
                    'max_tokens' => 450,
                ]);

            if (!$resp->successful()) {
                Log::warning('9Router chat non-2xx', ['status' => $resp->status()]);
                return null;
            }

            $data = $resp->json();
            $reply = trim((string) data_get($data, 'choices.0.message.content', ''));
            if ($reply === '') {
                return null;
            }

            $usedModel = (string) data_get($data, 'model', $model);

            return [
                'reply' => $reply,
                'actions' => $this->suggestActions($message),
                'source' => "9Router AI ({$usedModel})",
            ];
        } catch (\Throwable $e) {
            Log::warning('9Router chat error', ['error' => $e->getMessage()]);
            return null;
        }
    }

    private function buildLiveContext(string $message, string $role): string
    {
        $maskPublic = in_array($role, ['pimpinan', 'warga'], true);
        $requests = EmergencyRequest::with('auditLogs')->orderByDesc('urgency_score')->get();
        $resources = Resource::orderBy('id')->get();

        $active = $requests->whereNotIn('status', ['SELESAI', 'DITOLAK']);
        $critical = $active->where('urgency_level', 'KRITIS')->count();
        $overdue = $active->filter(
            fn ($r) => UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status)['overdue']
        )->count();

        $lines = [
            "Ringkasan: total={$requests->count()}, aktif={$active->count()}, kritis_aktif={$critical}, overdue={$overdue}, selesai={$requests->where('status', 'SELESAI')->count()}.",
            'Daftar Tiket:',
        ];

        foreach ($requests->take(12) as $r) {
            $sla = UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status);
            $name = $maskPublic ? UrgencyCalculator::maskName($r->reporter_name) : $r->reporter_name;
            $statusLabel = self::STATUS_LABELS[$r->status] ?? $r->status;
            $last = $r->auditLogs->last();
            $lines[] = "- {$r->ticket_code} | {$statusLabel} | {$r->urgency_level} ({$r->urgency_score}/100) | {$sla['label']} | {$r->district} | Pelapor: {$name} | Judul: {$r->title}"
                .($r->assigned_team ? " | Tim: {$r->assigned_team}" : '')
                .($last ? " | Update: {$last->action}" : '');
        }

        $lines[] = 'Stok Logistik Posko:';
        foreach ($resources as $res) {
            $pct = (int) round($res->stock / max(1, $res->capacity) * 100);
            $flag = $pct <= 30 ? ' [MENIPIS]' : '';
            $lines[] = "- {$res->code} {$res->name}: {$res->stock}/{$res->capacity} {$res->unit} ({$pct}%){$flag}";
        }

        // Pastikan tiket yang disebut eksplisit selalu disertakan
        if (preg_match('/RGV-\d{4}-\d{3}/', strtoupper($message), $m)) {
            $exact = $requests->firstWhere('ticket_code', $m[0]);
            if ($exact) {
                $lines[] = "Detail Tiket {$exact->ticket_code}: deskripsi=\"{$exact->description}\", terdampak={$exact->affected_people} jiwa, kategori={$exact->category}, bencana={$exact->disaster_type}.";
            }
        }

        return implode("\n", $lines);
    }

    private function suggestActions(string $raw): array
    {
        $q = mb_strtolower($raw);
        if (preg_match('/RGV-\d{4}-\d{3}/', strtoupper($raw), $m)) {
            return [
                ['label' => "Buka Detail {$m[0]}", 'openTicketId' => $m[0]],
                ['label' => 'Lihat Antrean Proses', 'navigate' => 'queue'],
            ];
        }
        if (preg_match('/(stok|logistik|masker|air|pangan|selimut|tenda|posko)/', $q)) {
            return [['label' => 'Buka Menu Stok Posko', 'navigate' => 'inventory']];
        }
        if (preg_match('/(banjir|asap|longsor|evakuasi|lapor|ajukan|butuh|minta)/', $q)) {
            return [
                ['label' => 'Buka Form Pengajuan', 'navigate' => 'submit'],
                ['label' => 'Cek Tiket Serupa', 'navigate' => 'track'],
            ];
        }

        return [
            ['label' => 'Buka Antrean Proses', 'navigate' => 'queue'],
            ['label' => 'Cek Stok Posko', 'navigate' => 'inventory'],
        ];
    }

    private function ruleBasedReply(string $raw, string $role): array
    {
        $q = mb_strtolower($raw);

        if (preg_match('/RGV-\d{4}-\d{3}/', strtoupper($raw), $m)) {
            $item = EmergencyRequest::with('auditLogs')->where('ticket_code', $m[0])->first();
            if (!$item) {
                return [
                    'reply' => "Saya tidak menemukan tiket **{$m[0]}** di data saat ini. Pastikan kode tiket benar atau buka halaman **Lacak & Publik** untuk mencari berdasarkan wilayah.",
                    'actions' => [['label' => 'Buka Lacak & Publik', 'navigate' => 'track']],
                    'source' => 'ResiliGov Live Data Engine',
                ];
            }
            $sla = UrgencyCalculator::getSlaInfo($item->created_at, $item->sla_hours, $item->status);
            $last = $item->auditLogs->last();
            $label = ['KRITIS' => 'Kritis', 'TINGGI' => 'Tinggi', 'SEDANG' => 'Sedang'][$item->urgency_level] ?? $item->urgency_level;
            $reply = "Status tiket **{$item->ticket_code}** — *{$item->title}*:\n"
                .'• **Status:** '.(self::STATUS_LABELS[$item->status] ?? $item->status)."\n"
                ."• **Prioritas:** {$label} (Skor {$item->urgency_score}/100 · {$sla['label']})\n"
                ."• **Wilayah:** {$item->district}\n"
                .($last ? "• **Update terakhir:** {$last->action} oleh {$last->actor_role}\n" : '')
                .($item->assigned_team ? "• **Tim lapangan:** {$item->assigned_team}" : '');

            return [
                'reply' => $reply,
                'actions' => [
                    ['label' => "Buka Detail {$item->ticket_code}", 'openTicketId' => $item->ticket_code],
                    ['label' => 'Lihat Antrean Proses', 'navigate' => 'queue'],
                ],
                'source' => 'ResiliGov Live Data Engine',
            ];
        }

        if (preg_match('/(stok|logistik|masker|air bersih|pangan|selimut|tenda|gudang|posko)/', $q)
            && !preg_match('/(ajukan|butuh|minta|kirim)/', $q)) {
            $resources = Resource::orderBy('id')->get();
            $lines = $resources->map(function ($r) {
                $pct = (int) round($r->stock / max(1, $r->capacity) * 100);
                return "• **{$r->name}:** {$r->stock} {$r->unit} ({$pct}%)".($pct <= 30 ? ' ⚠️ menipis' : '');
            });
            $low = $resources->filter(fn ($r) => $r->stock / max(1, $r->capacity) <= 0.3);

            return [
                'reply' => "Kondisi **Stok Logistik Posko** terkini:\n".$lines->implode("\n")
                    .($low->isNotEmpty()
                        ? "\n\nPerhatian: **".$low->pluck('name')->implode(', ').'** berada di bawah 30% kapasitas dan perlu segera di-restok oleh peran BPBD (L2).'
                        : "\n\nSeluruh stok saat ini berada pada level aman."),
                'actions' => [['label' => 'Buka Menu Stok Posko', 'navigate' => 'inventory']],
                'source' => 'ResiliGov Live Data Engine',
            ];
        }

        if (preg_match('/(kritis|ringkas|ringkasan|darurat|sla|terlambat|overdue|prioritas|aktif|rekap|kondisi)/', $q)
            && !preg_match('/(banjir.*rumah|lansia|evakuasi saya|butuh)/', $q)) {
            $all = EmergencyRequest::all();
            $active = $all->whereNotIn('status', ['SELESAI', 'DITOLAK'])
                ->sortByDesc('urgency_score')->values();
            $critical = $active->where('urgency_level', 'KRITIS');
            $overdue = $active->filter(fn ($r) => UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status)['overdue']);
            $topLines = $active->take(3)->map(function ($r) {
                $sla = UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status);
                $label = ['KRITIS' => 'Kritis', 'TINGGI' => 'Tinggi', 'SEDANG' => 'Sedang'][$r->urgency_level] ?? $r->urgency_level;
                return "• **{$r->ticket_code}** ({$label}, {$sla['label']}): {$r->title}";
            });

            return [
                'reply' => "Ringkasan kondisi **ResiliGov** saat ini (peran aktif: **{$role}**):\n"
                    ."• **Tiket aktif:** {$active->count()} dari {$all->count()} total\n"
                    ."• **Prioritas kritis aktif:** {$critical->count()}\n"
                    ."• **Melewati batas SLA:** {$overdue->count()}\n"
                    .'• **Menunggu konfirmasi warga:** '.$active->where('status', 'MENUNGGU_KONFIRMASI')->count()."\n\n"
                    ."**Prioritas teratas:**\n".($topLines->isNotEmpty() ? $topLines->implode("\n") : '• Belum ada tiket aktif.'),
                'actions' => [['label' => 'Buka Antrean Proses', 'navigate' => 'queue']],
                'source' => 'ResiliGov Live Data Engine',
            ];
        }

        if (preg_match('/(banjir|asap|kabut|longsor|pohon|gempa|evakuasi|terjebak|lansia|balita|sakit|surat|dispensasi|lapor|ajukan|butuh|minta)/', $q)) {
            $category = 'LOGISTIK';
            $disaster = 'Banjir';
            $severity = 'tinggi';
            $tips = 'Jaga barang penting di tempat tinggi dan koordinasikan titik temu aman bersama RT/RW.';
            if (preg_match('/(evakuasi|terjebak|arus|tenggelam|mengungsi|tenda)/', $q)) {
                $category = 'EVAKUASI';
                $severity = 'darurat';
                $tips = 'Segera pindah ke area lebih tinggi/zona aman, jauhi instalasi listrik yang terendam, dan siapkan kontak darurat.';
            } elseif (preg_match('/(pohon|jalan|tertutup|jembatan|drainase|fasilitas|lampu|sanitasi)/', $q)) {
                $category = 'PEMULIHAN';
                $disaster = str_contains($q, 'pohon') ? 'Angin Kencang / Pohon Tumbang' : 'Banjir';
                $tips = 'Pasang penanda peringatan sederhana di sekitar lokasi agar pengendara tidak mendekati titik bahaya.';
            } elseif (preg_match('/(surat|dispensasi|izin|sekolah|kerja|keterangan)/', $q)) {
                $category = 'SURAT';
                $severity = 'sedang';
                $tips = 'Siapkan nama instansi/sekolah tujuan serta nomor RT/RW sesuai KTP agar verifikasi kelurahan lebih cepat.';
            }
            if (preg_match('/(asap|kabut|sesak|napas|ispa)/', $q)) {
                $disaster = 'Kabut Asap';
                $tips = 'Kurangi aktivitas luar ruang, tutup celah ventilasi, dan gunakan masker filtrasi (N95/KF94) terutama bagi kelompok rentan.';
            } elseif (str_contains($q, 'longsor')) {
                $disaster = 'Tanah Longsor';
                $tips = 'Segera menjauh dari lereng atau tebing retak dan pantau arahan petugas setempat.';
            } elseif (str_contains($q, 'gempa')) {
                $disaster = 'Gempa Bumi';
            } elseif (preg_match('/(kering|air bersih)/', $q)) {
                $disaster = 'Kekeringan / Krisis Air';
            }
            $vulnerable = [];
            if (preg_match('/(lansia|nenek|kakek|orang tua)/', $q)) $vulnerable[] = 'lansia';
            if (preg_match('/(balita|bayi|anak)/', $q)) $vulnerable[] = 'balita';
            if (preg_match('/(hamil|menyusui)/', $q)) $vulnerable[] = 'hamil';
            if (preg_match('/(disabilitas|kursi roda|difabel)/', $q)) $vulnerable[] = 'disabilitas';

            $preview = UrgencyCalculator::calculateUrgency($category, $vulnerable ? 10 : 5, $vulnerable, $severity);

            return [
                'reply' => "Dari ceritamu, saya merekomendasikan pengajuan kategori **{$category}** untuk kondisi **{$disaster}**.\n"
                    ."• **Estimasi prioritas awal:** {$preview['label']} (skor ~{$preview['score']}/100 · target SLA {$preview['slaHours']} jam)\n"
                    .($vulnerable ? '• **Kelompok rentan terdeteksi:** '.implode(', ', $vulnerable)."\n" : '')
                    ."• **Saran keselamatan cepat:** {$tips}",
                'actions' => [
                    ['label' => 'Buka Form Pengajuan', 'navigate' => 'submit'],
                    ['label' => 'Cek Tiket Serupa', 'navigate' => 'track'],
                ],
                'source' => 'ResiliGov Triase Rule Engine',
            ];
        }

        if (preg_match('/(alur|cara|proses|persetujuan|approval|privasi|aman|sdg|axis|peran|role|bukti|konfirmasi)/', $q)) {
            return [
                'reply' => "Alur tata kelola **ResiliGov** dirancang transparan dan berlapis:\n"
                    ."1. **Warga** mengajukan layanan (skor urgensi & SLA otomatis).\n"
                    ."2. **Operator Kelurahan (L1)** memverifikasi validitas wilayah.\n"
                    ."3. **BPBD / Dinas (L2)** mengecek stok logistik, menyetujui, & menugaskan tim.\n"
                    ."4. **Petugas Lapangan** wajib mengunggah foto bukti pelaksanaan.\n"
                    ."5. **Warga** mengonfirmasi selesai (*closed-loop*) atau membuka ulang tiket.\n\n"
                    .'Identitas pelapor otomatis disamarkan pada tampilan publik/pimpinan.',
                'actions' => [
                    ['label' => 'Ajukan Layanan', 'navigate' => 'submit'],
                    ['label' => 'Lihat Antrean Proses', 'navigate' => 'queue'],
                ],
                'source' => 'ResiliGov Governance Guide',
            ];
        }

        return [
            'reply' => "Saya bisa membantu beberapa hal secara langsung dari data ResiliGov:\n"
                ."• Ketik kode tiket seperti **`RGV-2026-002`** untuk cek status.\n"
                ."• Tanya **\"Apa yang paling kritis sekarang?\"** untuk ringkasan SLA.\n"
                ."• Tanya **\"Bagaimana stok masker?\"** untuk memantau logistik posko.\n"
                .'• Ceritakan kondisi daruratmu (mis. *"Banjir setinggi lutut dan ada lansia"*) untuk panduan triase cepat.',
            'actions' => [
                ['label' => 'Ringkasan Kritis', 'prompt' => 'Apa yang paling kritis sekarang?'],
                ['label' => 'Cek Stok Posko', 'prompt' => 'Bagaimana kondisi stok logistik?'],
                ['label' => 'Cek RGV-2026-002', 'prompt' => 'Cek tiket RGV-2026-002'],
            ],
            'source' => 'ResiliGov Live Data Engine',
        ];
    }
}
