<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Services\UrgencyCalculator;
use App\Services\WorkflowService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EmergencyRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $mask = $request->query('role') === 'warga' || $request->query('public') === 'true';

        $query = EmergencyRequest::with(['requestedResource', 'auditLogs']);
        foreach (['status' => 'status', 'urgency' => 'urgency_level', 'district' => 'district', 'category' => 'category'] as $param => $column) {
            $value = $request->query($param);
            if ($value && $value !== 'ALL') {
                $query->where($column, $value);
            }
        }
        if ($q = trim((string) $request->query('q', ''))) {
            $query->where(function ($w) use ($q) {
                foreach (['ticket_code', 'title', 'district', 'unit_name', 'lead_agency', 'disaster_type', 'description'] as $col) {
                    $w->orWhere($col, 'like', "%{$q}%");
                }
            });
        }

        $list = $query->get()->sort(function ($a, $b) {
            $aDone = in_array($a->status, ['SELESAI', 'DITOLAK'], true);
            $bDone = in_array($b->status, ['SELESAI', 'DITOLAK'], true);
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

        $title = trim((string) ($p['title'] ?? ''));
        $reporterName = trim((string) ($p['reporterName'] ?? ''));
        $district = trim((string) ($p['district'] ?? ''));
        $leadAgency = trim((string) ($p['leadAgency'] ?? ''));
        $address = trim((string) ($p['address'] ?? ''));
        if ($address === '' && $district !== '') {
            $address = $district.', Kota Samarinda';
        }
        $description = trim((string) ($p['description'] ?? ''));

        if (mb_strlen($title) < 6) {
            $errors['title'] = 'Judul permohonan minimal 6 karakter.';
        }
        if (mb_strlen($reporterName) < 3) {
            $errors['reporterName'] = 'Nama pemohon wajib diisi.';
        }
        if ($district === '') {
            $errors['district'] = 'Lokasi di Samarinda wajib diisi.';
        }
        if (mb_strlen($leadAgency) < 3) {
            $errors['leadAgency'] = 'Pilih 1 instansi penanggung jawab utama.';
        }
        if (mb_strlen($description) < 12) {
            $errors['description'] = 'Rincian kebutuhan minimal 12 karakter.';
        }
        if ($errors) {
            return response()->json(['error' => 'Validasi formulir gagal.', 'fields' => $errors], 400);
        }

        $rawSupporting = $p['supportingAgencies'] ?? [];
        if (is_string($rawSupporting)) {
            $supporting = array_values(array_filter(array_map('trim', explode(',', $rawSupporting))));
        } elseif (is_array($rawSupporting)) {
            $supporting = array_values(array_filter(array_map('trim', $rawSupporting)));
        } else {
            $supporting = [];
        }

        $dueAt = null;
        if (!empty($p['dueAt'])) {
            try {
                $dueAt = Carbon::parse($p['dueAt']);
            } catch (\Throwable) {
                $dueAt = null;
            }
        }

        $urgency = UrgencyCalculator::calculateUrgency(
            $p['category'] ?? 'LOGISTIK',
            max(1, (int) ($p['affectedCount'] ?? 1)),
            is_array($p['vulnerableGroups'] ?? null) ? $p['vulnerableGroups'] : [],
            $p['severity'] ?? 'sedang'
        );

        $item = DB::transaction(function () use ($p, $urgency, $title, $reporterName, $district, $leadAgency, $supporting, $address, $description, $dueAt) {
            $maxSeq = 150;
            $codes = EmergencyRequest::pluck('ticket_code');
            foreach ($codes as $code) {
                if (preg_match('/(\d+)$/', (string) $code, $m)) {
                    $maxSeq = max($maxSeq, (int) $m[1]);
                }
            }
            $seq = $maxSeq + 1;

            $resource = null;
            $qty = null;
            if (!empty($p['resourceId']) && (int) ($p['resourceQty'] ?? 0) > 0) {
                $resource = Resource::where('code', $p['resourceId'])->first();
                if ($resource) {
                    $qty = min(500, (int) $p['resourceQty']);
                }
            }

            $reporterPhone = trim((string) ($p['reporterPhone'] ?? ''));
            if ($reporterPhone === '') {
                $reporterPhone = '-';
            }

            $item = EmergencyRequest::create([
                'ticket_code' => 'ULIN-'.str_pad((string) $seq, 4, '0', STR_PAD_LEFT),
                'title' => $title,
                'category' => $p['category'] ?? 'LOGISTIK',
                'disaster_type' => $p['disasterType'] ?? 'Kabut Asap',
                'district' => $district,
                'unit_name' => trim((string) ($p['unitName'] ?? '')) ?: 'Warga Kota Samarinda',
                'lead_agency' => $leadAgency,
                'supporting_agencies' => $supporting,
                'address' => $address,
                'reporter_name' => $reporterName,
                'reporter_phone' => $reporterPhone,
                'affected_people' => max(1, (int) ($p['affectedCount'] ?? 1)),
                'vulnerable_groups' => is_array($p['vulnerableGroups'] ?? null) ? $p['vulnerableGroups'] : [],
                'severity' => $p['severity'] ?? 'sedang',
                'description' => $description,
                'requested_resource_id' => $resource?->id,
                'requested_qty' => $qty,
                'urgency_level' => $urgency['level'],
                'urgency_score' => $urgency['score'],
                'urgency_reasons' => $urgency['reasons'],
                'sla_hours' => $urgency['slaHours'],
                'due_at' => $dueAt ?? now()->addHours($urgency['slaHours']),
                'status' => 'DIAJUKAN',
            ]);

            $supportText = $supporting ? ' · Pendukung: '.implode(', ', $supporting) : '';
            $item->auditLogs()->create([
                'actor_name' => $reporterName,
                'actor_role' => WorkflowService::ROLES['warga']['label'],
                'action' => 'Diajukan',
                'from_status' => null,
                'to_status' => 'DIAJUKAN',
                'note' => "PJ Utama: {$leadAgency}{$supportText}. Prioritas: {$urgency['label']} (skor {$urgency['score']}/100, SLA {$urgency['slaHours']} jam).",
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
