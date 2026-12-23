<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\RequestAuditLog;
use App\Services\UrgencyCalculator;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    public function requestsCsv(Request $request): StreamedResponse
    {
        $role = (string) $request->query('role', 'warga');
        $mask = in_array($role, ['pimpinan', 'warga'], true) || $request->query('public') === 'true';

        $rows = EmergencyRequest::with('requestedResource')
            ->orderByDesc('urgency_score')
            ->orderByDesc('created_at')
            ->get();

        return response()->streamDownload(function () use ($rows, $mask) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM agar Excel langsung membaca karakter Indonesia dengan benar
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Kode Tiket', 'Judul', 'Kategori', 'Bencana', 'Kelurahan',
                'Pelapor', 'Kontak', 'Jiwa Terdampak', 'Prioritas', 'Skor',
                'SLA Jam', 'Status', 'Tim', 'Dibuat',
            ]);

            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->ticket_code,
                    $r->title,
                    $r->category,
                    $r->disaster_type,
                    $r->district,
                    $mask ? UrgencyCalculator::maskName($r->reporter_name) : $r->reporter_name,
                    $mask ? UrgencyCalculator::maskPhone($r->reporter_phone) : $r->reporter_phone,
                    $r->affected_people,
                    $r->urgency_level,
                    $r->urgency_score,
                    $r->sla_hours,
                    $r->status,
                    $r->assigned_team ?? '-',
                    $r->created_at?->toDateTimeString() ?? '-',
                ]);
            }
            fclose($out);
        }, 'resiligov-permohonan.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function auditCsv(Request $request): StreamedResponse
    {
        $role = (string) $request->query('role', 'warga');
        $mask = in_array($role, ['pimpinan', 'warga'], true) || $request->query('public') === 'true';

        $logs = RequestAuditLog::with('emergencyRequest')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return response()->streamDownload(function () use ($logs, $mask) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Waktu', 'Kode Tiket', 'Aksi', 'Aktor', 'Peran',
                'Status Awal', 'Status Tujuan', 'Catatan',
            ]);

            foreach ($logs as $log) {
                fputcsv($out, [
                    $log->created_at?->toDateTimeString() ?? '-',
                    $log->emergencyRequest?->ticket_code ?? '-',
                    $log->action,
                    $mask ? UrgencyCalculator::maskName($log->actor_name) : $log->actor_name,
                    $log->actor_role,
                    $log->from_status ?? '-',
                    $log->to_status ?? '-',
                    $log->note ?? '-',
                ]);
            }
            fclose($out);
        }, 'resiligov-audit-trail.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
