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
 * Asisten ULIN (Kota Samarinda):
 * - Prioritas 1: Jika NINEROUTER_API_KEY diisi di .env, gunakan API 9Router.
 * - Prioritas 2: Jika OLLAMA_ENABLED=true, gunakan Ollama lokal (OpenAI-compatible /v1).
 * - Prioritas 3: Fallback otomatis ke rule engine berbasis data SQLite live.
 */
class ChatController extends Controller
{
    private const STATUS_LABELS = [
        'DIAJUKAN' => 'Diajukan',
        'PERLU_REVISI' => 'Perlu Revisi',
        'PERSETUJUAN_INSTANSI' => 'Persetujuan Admin Instansi',
        'KEPUTUSAN_KOORDINATOR' => 'Menunggu Keputusan Koordinator',
        'DITUGASKAN' => 'Ditugaskan ke Petugas',
        'VERIFIKASI_BUKTI' => 'Verifikasi Bukti',
        'SELESAI' => 'Selesai Terverifikasi',
        'DITOLAK' => 'Ditolak',
    ];

    public function __invoke(Request $request): JsonResponse
    {
        $raw = trim((string) $request->input('message', ''));
        $role = (string) $request->input('activeRole', 'warga');
        $hasNineRouter = (string) config('services.nine_router.api_key', '') !== '';
        $ollamaEnabled = (bool) config('services.ollama.enabled', false);

        if ($raw === '') {
            $defaultSource = $hasNineRouter
                ? 'Asisten ULIN'
                : ($ollamaEnabled ? 'Asisten ULIN (Ollama)' : 'Data ULIN');

            return response()->json([
                'reply' => 'Masukkan kode tiket (misalnya `ULIN-0151`), tanyakan kondisi darurat paling kritis, cek stok logistik posko Samarinda, atau jelaskan keluhan Anda.',
                'actions' => [
                    ['label' => 'Ringkasan Kritis', 'prompt' => 'Apa yang paling kritis sekarang?'],
                    ['label' => 'Cek Stok Posko', 'prompt' => 'Bagaimana kondisi stok logistik?'],
                    ['label' => 'Cek ULIN-0151', 'prompt' => 'Cek tiket ULIN-0151'],
                ],
                'source' => $defaultSource,
            ]);
        }

        if ($hasNineRouter) {
            $aiResponse = $this->tryOpenAiCompatible(
                (string) config('services.nine_router.base_url', 'http://127.0.0.1:20128/v1'),
                (string) config('services.nine_router.model', 'tier-mid'),
                $raw,
                $role,
                (string) config('services.nine_router.api_key', ''),
                max(5, (int) config('services.nine_router.timeout', 25)),
                'Asisten ULIN',
                false
            );
            if ($aiResponse !== null) {
                return response()->json($aiResponse);
            }
        }

        if ($ollamaEnabled) {
            $ollamaResponse = $this->tryOpenAiCompatible(
                (string) config('services.ollama.base_url', 'http://127.0.0.1:11434/v1'),
                (string) config('services.ollama.model', 'qwen3:4b-instruct'),
                $raw,
                $role,
                null,
                max(5, (int) config('services.ollama.timeout', 25)),
                'Asisten ULIN (Ollama)',
                true
            );
            if ($ollamaResponse !== null) {
                return response()->json($ollamaResponse);
            }
        }

        return response()->json($this->ruleBasedReply($raw, $role));
    }

    private function tryOpenAiCompatible(
        string $baseUrl,
        string $model,
        string $message,
        string $role,
        ?string $apiKey,
        int $timeout,
        string $sourceLabel,
        bool $isOllama = false
    ): ?array {
        $baseUrl = rtrim($baseUrl, '/');
        $context = $this->buildLiveContext($message, $role);
        $systemPrompt = implode("\n", [
            'Kamu adalah Sari, asisten Meja Bantu ULIN untuk koordinasi layanan darurat publik Kota Samarinda.',
            'Jawab dengan bahasa Indonesia yang hangat, ramah, natural, dan ringkas (2 sampai 4 kalimat agar nyaman dibacakan dengan suara).',
            'Hindari gaya bahasa kaku atau AI slop, hindari tanda seru berlebihan, dan jangan pernah memakai emoji atau emotikon.',
            'Gunakan HANYA data ULIN di bawah untuk status tiket, instansi utama, instansi pendukung, stok, dan SLA. Jangan mengarang kode tiket atau angka stok.',
            'ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.',
            'Jangan pernah membocorkan nama atau nomor telepon asli pelapor yang disamarkan.',
            '',
            "=== PERAN AKTIF PENGGUNA: {$role} ===",
            $context,
        ]);

        $userContent = $isOllama ? "/no_think\n{$message}" : $message;

        try {
            $http = Http::timeout($timeout)->acceptJson();
            if ($apiKey !== null && $apiKey !== '') {
                $http = $http->withToken($apiKey);
            }

            $resp = $http->post("{$baseUrl}/chat/completions", [
                'model' => $model,
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userContent],
                ],
                'temperature' => $isOllama ? 0.35 : 0.3,
                'max_tokens' => $isOllama ? 260 : 450,
            ]);

            if (!$resp->successful()) {
                Log::warning("{$sourceLabel} chat non-2xx", ['status' => $resp->status(), 'model' => $model]);
                return null;
            }

            $data = $resp->json();
            $reply = (string) data_get($data, 'choices.0.message.content', '');
            $reply = preg_replace('/<think>[\s\S]*?<\/think>/i', '', $reply) ?? $reply;
            $reply = trim($reply);
            if ($reply === '') {
                return null;
            }

            return [
                'reply' => $reply,
                'actions' => $this->suggestActions($message),
                'source' => $sourceLabel,
            ];
        } catch (\Throwable $e) {
            Log::warning("{$sourceLabel} chat error", ['error' => $e->getMessage(), 'model' => $model]);
            return null;
        }
    }

    private function buildLiveContext(string $message, string $role): string
    {
        $maskPublic = $role === 'warga';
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
            $support = $r->supporting_agencies ? implode(', ', $r->supporting_agencies) : '-';
            $last = $r->auditLogs->last();
            $lines[] = "- {$r->ticket_code} | {$statusLabel} | {$r->urgency_level} ({$r->urgency_score}/100) | {$sla['label']} | {$r->district} | PJ Utama: {$r->lead_agency} | Pendukung: {$support} | Pelapor: {$name} | Judul: {$r->title}"
                .($r->assigned_team ? " | Tim: {$r->assigned_team}" : '')
                .($last ? " | Update: {$last->action}" : '');
        }

        $lines[] = 'Stok Logistik Posko Samarinda:';
        foreach ($resources as $res) {
            $pct = (int) round($res->stock / max(1, $res->capacity) * 100);
            $flag = $pct <= 30 ? ' [MENIPIS]' : '';
            $lines[] = "- {$res->code} {$res->name}: {$res->stock}/{$res->capacity} {$res->unit} ({$pct}%){$flag}";
        }

        if (preg_match('/(?:ULIN-\d{4}|RGV-\d{4}-\d{3})/', strtoupper($message), $m)) {
            $exact = $requests->firstWhere('ticket_code', $m[0]);
            if ($exact) {
                $lines[] = "Detail Tiket {$exact->ticket_code}: unit=\"{$exact->unit_name}\", deskripsi=\"{$exact->description}\", terdampak={$exact->affected_people} jiwa, kategori={$exact->category}, bencana={$exact->disaster_type}.";
            }
        }

        return implode("\n", $lines);
    }

    private function suggestActions(string $raw): array
    {
        $q = mb_strtolower($raw);
        if (preg_match('/(?:ULIN-\d{4}|RGV-\d{4}-\d{3})/', strtoupper($raw), $m)) {
            return [
                ['label' => "Buka Detail {$m[0]}", 'openTicketId' => $m[0]],
                ['label' => 'Lihat Persetujuan', 'navigate' => 'queue'],
            ];
        }
        if (preg_match('/(stok|logistik|masker|air|pangan|selimut|tenda|posko|hepa)/', $q)) {
            return [['label' => 'Buka Tindak Lanjut & Stok', 'navigate' => 'inventory']];
        }
        if (preg_match('/(banjir|asap|longsor|evakuasi|lapor|ajukan|butuh|minta)/', $q)) {
            return [
                ['label' => 'Buka Form Pengajuan', 'navigate' => 'submit'],
                ['label' => 'Lacak Permohonan', 'navigate' => 'track'],
            ];
        }

        return [
            ['label' => 'Lihat Persetujuan', 'navigate' => 'queue'],
            ['label' => 'Cek Stok Posko', 'navigate' => 'inventory'],
        ];
    }

    private function ruleBasedReply(string $raw, string $role): array
    {
        $q = mb_strtolower($raw);

        if (preg_match('/(?:ULIN-\d{4}|RGV-\d{4}-\d{3})/', strtoupper($raw), $m)) {
            $item = EmergencyRequest::with('auditLogs')->where('ticket_code', $m[0])->first();
            if (!$item) {
                return [
                    'reply' => "Tiket **{$m[0]}** tidak ditemukan di data ULIN saat ini. Pastikan kode tiket benar atau buka halaman **Pelacakan Permohonan**.",
                    'actions' => [['label' => 'Buka Pelacakan', 'navigate' => 'track']],
                    'source' => 'Data ULIN',
                ];
            }
            $sla = UrgencyCalculator::getSlaInfo($item->created_at, $item->sla_hours, $item->status);
            $last = $item->auditLogs->last();
            $label = ['KRITIS' => 'Kritis', 'TINGGI' => 'Tinggi', 'SEDANG' => 'Sedang'][$item->urgency_level] ?? $item->urgency_level;
            $support = $item->supporting_agencies ? implode(', ', $item->supporting_agencies) : 'Tidak ada';
            $reply = "Status tiket **{$item->ticket_code}**: *{$item->title}*\n"
                .'• **Status:** '.(self::STATUS_LABELS[$item->status] ?? $item->status)."\n"
                ."• **Prioritas:** {$label} (Skor {$item->urgency_score}/100 · {$sla['label']})\n"
                ."• **Lokasi:** {$item->district}\n"
                .'• **PJ Utama:** '.($item->lead_agency ?: 'BPBD Kota Samarinda')."\n"
                ."• **Pendukung:** {$support}\n"
                .($last ? "• **Update terakhir:** {$last->action} oleh {$last->actor_role}\n" : '')
                .($item->assigned_team ? "• **Tim lapangan:** {$item->assigned_team}" : '');

            return [
                'reply' => $reply,
                'actions' => [
                    ['label' => "Buka Detail {$item->ticket_code}", 'openTicketId' => $item->ticket_code],
                    ['label' => 'Lihat Persetujuan', 'navigate' => 'queue'],
                ],
                'source' => 'Data ULIN',
            ];
        }

        if (preg_match('/(stok|logistik|masker|air bersih|pangan|selimut|tenda|gudang|posko|hepa)/', $q)
            && !preg_match('/(ajukan|butuh|minta|kirim)/', $q)) {
            $resources = Resource::orderBy('id')->get();
            $lines = $resources->map(function ($r) {
                $pct = (int) round($r->stock / max(1, $r->capacity) * 100);
                return "• **{$r->name}:** {$r->stock} {$r->unit} ({$pct}%)".($pct <= 30 ? ' (menipis)' : '');
            });
            $low = $resources->filter(fn ($r) => $r->stock / max(1, $r->capacity) <= 0.3);

            return [
                'reply' => "Kondisi **Stok Logistik Posko Samarinda**:\n".$lines->implode("\n")
                    .($low->isNotEmpty()
                        ? "\n\nPerhatian: **".$low->pluck('name')->implode(', ').'** berada di bawah 30% kapasitas dan perlu ditambah oleh Admin Instansi, Koordinator, atau Admin ULIN.'
                        : "\n\nSeluruh stok saat ini berada pada level aman."),
                'actions' => [['label' => 'Buka Tindak Lanjut & Stok', 'navigate' => 'inventory']],
                'source' => 'Data ULIN',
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
                'reply' => "Ringkasan kondisi **ULIN Samarinda** (peran aktif: **{$role}**):\n"
                    ."• **Tiket aktif:** {$active->count()} dari {$all->count()} total\n"
                    ."• **Prioritas kritis aktif:** {$critical->count()}\n"
                    ."• **Melewati batas SLA:** {$overdue->count()}\n"
                    .'• **Menunggu verifikasi bukti:** '.$active->where('status', 'VERIFIKASI_BUKTI')->count()."\n\n"
                    ."**Prioritas teratas:**\n".($topLines->isNotEmpty() ? $topLines->implode("\n") : '• Belum ada tiket aktif.'),
                'actions' => [['label' => 'Lihat Persetujuan', 'navigate' => 'queue']],
                'source' => 'Data ULIN',
            ];
        }

        if (preg_match('/(banjir|asap|kabut|longsor|pohon|gempa|evakuasi|terjebak|lansia|balita|sakit|surat|dispensasi|lapor|ajukan|butuh|minta)/', $q)) {
            $category = 'LOGISTIK';
            $disaster = 'Kabut Asap';
            $severity = 'tinggi';
            $tips = 'Jaga barang penting di tempat aman dan koordinasikan titik temu bersama pengurus setempat.';
            if (preg_match('/(evakuasi|terjebak|arus|tenggelam|mengungsi|tenda)/', $q)) {
                $category = 'EVAKUASI';
                $disaster = str_contains($q, 'banjir') ? 'Banjir' : 'Kabut Asap';
                $severity = 'darurat';
                $tips = 'Segera pindah ke area yang lebih tinggi atau ruang aman, jauhi instalasi listrik yang terendam, dan siapkan kontak darurat.';
            } elseif (preg_match('/(pohon|jalan|tertutup|jembatan|drainase|fasilitas|lampu|sanitasi)/', $q)) {
                $category = 'PEMULIHAN';
                $disaster = str_contains($q, 'pohon') ? 'Angin Kencang / Pohon Tumbang' : 'Banjir';
                $tips = 'Pasang penanda peringatan sederhana di sekitar lokasi agar pengendara tidak mendekati titik bahaya.';
            } elseif (preg_match('/(surat|dispensasi|izin|sekolah|kerja|keterangan)/', $q)) {
                $category = 'SURAT';
                $severity = 'sedang';
                $tips = 'Siapkan nama unit atau instansi tujuan serta lokasi sesuai identitas agar verifikasi lebih cepat.';
            }
            if (preg_match('/(asap|kabut|sesak|napas|ispa)/', $q)) {
                $disaster = 'Kabut Asap';
                $tips = 'Kurangi aktivitas luar ruang, tutup celah ventilasi, dan gunakan masker filtrasi (N95/KF94).';
            } elseif (str_contains($q, 'longsor')) {
                $disaster = 'Tanah Longsor';
                $tips = 'Menjauh dari lereng atau tebing retak dan ikuti arahan petugas setempat.';
            } elseif (str_contains($q, 'gempa')) {
                $disaster = 'Gempa Bumi';
            }
            $vulnerable = [];
            if (preg_match('/(lansia|nenek|kakek|orang tua)/', $q)) $vulnerable[] = 'lansia';
            if (preg_match('/(balita|bayi|anak)/', $q)) $vulnerable[] = 'balita';
            if (preg_match('/(hamil|menyusui)/', $q)) $vulnerable[] = 'hamil';
            if (preg_match('/(disabilitas|kursi roda|difabel)/', $q)) $vulnerable[] = 'disabilitas';

            $preview = UrgencyCalculator::calculateUrgency($category, $vulnerable ? 10 : 5, $vulnerable, $severity);

            return [
                'reply' => "Berdasarkan keterangan Anda, kategori yang sesuai adalah **{$category}** untuk kejadian **{$disaster}**.\n"
                    ."• **Estimasi prioritas awal:** {$preview['label']} (skor ~{$preview['score']}/100 · target SLA {$preview['slaHours']} jam)\n"
                    .($vulnerable ? '• **Kelompok rentan terdeteksi:** '.implode(', ', $vulnerable)."\n" : '')
                    ."• **Saran keselamatan:** {$tips}\n\n"
                    .'Catatan: ULIN tidak menggantikan BPBD, Damkar, kepolisian, rumah sakit, PLN, atau PDAM.',
                'actions' => [
                    ['label' => 'Buka Form Pengajuan', 'navigate' => 'submit'],
                    ['label' => 'Lacak Permohonan', 'navigate' => 'track'],
                ],
                'source' => 'Panduan Triase',
            ];
        }

        if (preg_match('/(alur|cara|proses|persetujuan|approval|privasi|aman|peran|role|bukti|konfirmasi|verifikasi)/', $q)) {
            return [
                'reply' => "Alur penanganan permohonan di **ULIN Kota Samarinda**:\n"
                    ."1. **Warga** mengajukan permohonan dengan 1 instansi penanggung jawab utama dan instansi pendukung.\n"
                    ."2. **Verifikator** memeriksa kelengkapan pengajuan dan koordinasi instansi.\n"
                    ."3. **Admin Instansi** menyetujui kesiapan sumber daya tingkat 1.\n"
                    ."4. **Koordinator** menetapkan keputusan akhir (Setujui, Minta revisi, atau Tolak).\n"
                    ."5. **Petugas** melaksanakan tindak lanjut dan mengunggah bukti (PDF/JPG/PNG).\n"
                    ."6. **Verifikator** memverifikasi bukti sebelum laporan ditutup (gerbang verifikasi).\n\n"
                    .'Identitas pelapor otomatis disamarkan pada tampilan warga/publik.',
                'actions' => [
                    ['label' => 'Ajukan Permohonan', 'navigate' => 'submit'],
                    ['label' => 'Lihat Persetujuan', 'navigate' => 'queue'],
                ],
                'source' => 'Panduan Layanan',
            ];
        }

        return [
            'reply' => "Saya dapat membantu beberapa hal dari data ULIN Samarinda:\n"
                ."• Ketik kode tiket seperti **`ULIN-0151`** untuk memeriksa status.\n"
                ."• Tanya **\"Apa yang paling kritis sekarang?\"** untuk ringkasan SLA.\n"
                ."• Tanya **\"Bagaimana stok masker?\"** untuk memantau logistik posko.\n"
                .'• Jelaskan kondisi darurat Anda untuk panduan kategori dan triase awal.',
            'actions' => [
                ['label' => 'Ringkasan Kritis', 'prompt' => 'Apa yang paling kritis sekarang?'],
                ['label' => 'Cek Stok Posko', 'prompt' => 'Bagaimana kondisi stok logistik?'],
                ['label' => 'Cek ULIN-0151', 'prompt' => 'Cek tiket ULIN-0151'],
            ],
            'source' => 'Data ULIN',
        ];
    }
}
