<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Services\UrgencyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Artisan;

class SystemController extends Controller
{
    public function health(): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'service' => 'ULIN API',
            'mode' => 'laravel',
            'timestamp' => now()->toISOString(),
        ]);
    }

    public function stats(): JsonResponse
    {
        $requests = EmergencyRequest::all();
        $resources = Resource::all();
        $total = $requests->count();
        $overdue = $requests->filter(
            fn ($r) => UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status)['overdue']
        )->count();

        return response()->json([
            'total' => $total,
            'aktif' => $requests->whereNotIn('status', ['SELESAI', 'DITOLAK'])->count(),
            'selesai' => $requests->where('status', 'SELESAI')->count(),
            'kritisAktif' => $requests->where('urgency_level', 'KRITIS')
                ->whereNotIn('status', ['SELESAI', 'DITOLAK'])->count(),
            'overdue' => $overdue,
            'menungguPersetujuan' => $requests->whereIn('status', ['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'])->count(),
            'verifikasiBukti' => $requests->where('status', 'VERIFIKASI_BUKTI')->count(),
            'menungguKonfirmasi' => $requests->where('status', 'VERIFIKASI_BUKTI')->count(),
            'lowStock' => $resources->filter(fn ($r) => $r->capacity > 0 && $r->stock / $r->capacity <= 0.3)->count(),
            'slaCompliance' => $total === 0 ? 100 : (int) round((($total - $overdue) / $total) * 100),
        ]);
    }

    public function reset(): JsonResponse
    {
        if (app()->isProduction() && ! filter_var(env('ALLOW_DEMO_RESET', false), FILTER_VALIDATE_BOOLEAN)) {
            return response()->json(['error' => 'Reset demo dinonaktifkan pada mode produksi.'], 403);
        }

        Artisan::call('migrate:fresh', ['--seed' => true, '--force' => true]);

        return response()->json([
            'ok' => true,
            'requests' => EmergencyRequest::with(['requestedResource', 'auditLogs'])->get()
                ->map(fn ($r) => $r->toApiArray())->all(),
            'resources' => Resource::orderBy('id')->get()->map(fn ($r) => $r->toApiArray())->all(),
        ]);
    }
}
