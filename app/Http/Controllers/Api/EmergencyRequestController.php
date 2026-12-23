<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Services\UrgencyCalculator;
use App\Services\WorkflowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EmergencyRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $mask = $request->query('role') === 'pimpinan' || $request->query('public') === 'true';

        $query = EmergencyRequest::with(['requestedResource', 'auditLogs']);
        foreach (['status' => 'status', 'urgency' => 'urgency_level', 'district' => 'district', 'category' => 'category'] as $param => $column) {
            $value = $request->query($param);
            if ($value && $value !== 'ALL') {
                $query->where($column, $value);
            }
        }
        if ($q = trim((string) $request->query('q', ''))) {
            $query->where(function ($w) use ($q) {
                foreach (['ticket_code', 'title', 'district', 'disaster_type', 'description'] as $col) {
                    $w->orWhere($col, 'like', "%{$q}%");
                }
            });
        }

        $list = $query->get()->sort(function ($a, $b) {
            $aDone = in_array($a->status, ['SELESAI', 'DITOLAK']);
            $bDone = in_array($b->status, ['SELESAI', 'DITOLAK']);
            if ($aDone !== $bDone) {
                return $aDone ? 1 : -1;
            }
            if ($a->urgency_score !== $b->urgency_score) {
                return $b->urgency_score <=> $a->urgency_score;
            }
            return $b->created_at <=> $a->created_at;
        })->values();

        return response()->json($list->map(fn ($r) => $r->toApiArray($mask))->all());
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $item = EmergencyRequest::with(['requestedResource', 'auditLogs'])
            ->where('ticket_code', $id)->first();
        if (!$item) {
            return response()->json(['error' => 'Permohonan tidak ditemukan.'], 404);
        }
        return response()->json($item->toApiArray($request->query('public') === 'true'));
    }

    public function store(Request $request): JsonResponse
    {
        $p = $request->all();
        $errors = [];
        if (mb_strlen(trim((string) ($p['title'] ?? ''))) < 8) {
            $errors['title'] = 'Judul permohonan minimal 8 karakter.';
        }
        if (mb_strlen(trim((string) ($p['reporterName'] ?? ''))) < 3) {
            $errors['reporterName'] = 'Nama lengkap pemohon wajib diisi.';
        }
        if (strlen(preg_replace('/\D/', '', (string) ($p['reporterPhone'] ?? ''))) < 9) {
            $errors['reporterPhone'] = 'Nomor kontak/WhatsApp minimal 9 digit.';
        }
        if (empty($p['district'])) {
            $errors['district'] = 'Pilih kelurahan/wilayah terdampak.';
        }
        if (mb_strlen(trim((string) ($p['address'] ?? ''))) < 6) {
            $errors['address'] = 'Alamat atau patokan lokasi wajib diisi.';
        }
        if (mb_strlen(trim((string) ($p['description'] ?? ''))) < 15) {
            $errors['description'] = 'Kronologi & detail kebutuhan minimal 15 karakter.';
        }
        if ($errors) {
            return response()->json(['error' => 'Validasi formulir gagal.', 'fields' => $errors], 400);
        }

        $urgency = UrgencyCalculator::calculateUrgency(
            $p['category'] ?? 'LOGISTIK',
            max(1, (int) ($p['affectedCount'] ?? 1)),
            is_array($p['vulnerableGroups'] ?? null) ? $p['vulnerableGroups'] : [],
            $p['severity'] ?? 'sedang'
        );

        $item = DB::transaction(function () use ($p, $urgency) {
            $seq = (int) EmergencyRequest::max('id') + 1;
            // Jaga format RGV-2026-XXX walau id DB tidak sama dengan nomor tiket seed.
            $lastCode = EmergencyRequest::orderByDesc('ticket_code')->value('ticket_code');
            if ($lastCode && preg_match('/(\d+)$/', $lastCode, $m)) {
                $seq = max($seq, (int) $m[1] + 1);
            }

            $resource = null;
            $qty = null;
            if (!empty($p['resourceId']) && (int) ($p['resourceQty'] ?? 0) > 0) {
                $resource = Resource::where('code', $p['resourceId'])->first();
                if ($resource) {
                    $qty = min(500, (int) $p['resourceQty']);
                }
            }

            $item = EmergencyRequest::create([
                'ticket_code' => 'RGV-2026-'.str_pad((string) $seq, 3, '0', STR_PAD_LEFT),
                'title' => trim($p['title']),
                'category' => $p['category'] ?? 'LOGISTIK',
                'disaster_type' => $p['disasterType'] ?? 'Banjir',
                'district' => trim($p['district']),
                'address' => trim($p['address']),
                'reporter_name' => trim($p['reporterName']),
                'reporter_phone' => trim($p['reporterPhone']),
                'affected_people' => max(1, (int) ($p['affectedCount'] ?? 1)),
                'vulnerable_groups' => is_array($p['vulnerableGroups'] ?? null) ? $p['vulnerableGroups'] : [],
                'severity' => $p['severity'] ?? 'sedang',
                'description' => trim($p['description']),
                'requested_resource_id' => $resource?->id,
                'requested_qty' => $qty,
                'urgency_level' => $urgency['level'],
                'urgency_score' => $urgency['score'],
                'urgency_reasons' => $urgency['reasons'],
                'sla_hours' => $urgency['slaHours'],
                'status' => 'DIAJUKAN',
            ]);
            $item->auditLogs()->create([
                'actor_name' => trim($p['reporterName']),
                'actor_role' => WorkflowService::ROLES['warga']['label'],
                'action' => 'Permohonan diajukan',
                'from_status' => null,
                'to_status' => 'DIAJUKAN',
                'note' => "Prioritas otomatis: {$urgency['label']} (Skor {$urgency['score']}/100, SLA {$urgency['slaHours']} jam).",
                'created_at' => now(),
            ]);
            return $item;
        });

        $item->load(['requestedResource', 'auditLogs']);
        return response()->json($item->toApiArray(), 201);
    }

    public function transition(Request $request, string $id, WorkflowService $workflow): JsonResponse
    {
        $item = EmergencyRequest::where('ticket_code', $id)->first();
        if (!$item) {
            return response()->json(['error' => 'Tiket tidak ditemukan.'], 404);
        }
        $result = $workflow->transition($item, $request->all());
        return response()->json($result['body'], $result['status']);
    }
}
