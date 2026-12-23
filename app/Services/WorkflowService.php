<?php

namespace App\Services;

use App\Models\EmergencyRequest;
use App\Models\Resource;
use Illuminate\Support\Facades\DB;

/**
 * Transisi workflow 6 peran ULIN (Kota Samarinda).
 * Semua perubahan status, audit log, dan pengurangan stok logistik berjalan
 * dalam satu DB::transaction dengan decrement atomik bersyarat (WHERE stock >= qty).
 */
class WorkflowService
{
    public const ROLES = [
        'warga' => ['label' => 'Warga', 'actorName' => 'Dina Pratiwi'],
        'petugas' => ['label' => 'Petugas', 'actorName' => 'Arif Wibowo'],
        'verifikator' => ['label' => 'Verifikator', 'actorName' => 'Rina Mahendra'],
        'admin_instansi' => ['label' => 'Admin Instansi', 'actorName' => 'Bapak Satria'],
        'koordinator' => ['label' => 'Koordinator', 'actorName' => 'Ibu Ratna'],
        'admin_ulin' => ['label' => 'Admin ULIN', 'actorName' => 'Ibu Ratna'],
    ];

    /** @return array{status:int, body:array} */
    public function transition(EmergencyRequest $item, array $payload): array
    {
        $action = $payload['action'] ?? null;
        $roleId = $payload['roleId'] ?? null;
        $note = trim((string) ($payload['note'] ?? ''));
        $evidence = $payload['evidence'] ?? null;

        if (!isset(self::ROLES[$roleId])) {
            return $this->error(400, 'Peran pengguna tidak dikenali.');
        }
        $actor = trim((string) ($payload['actorName'] ?? self::ROLES[$roleId]['actorName']));

        try {
            return DB::transaction(function () use ($item, $action, $roleId, $note, $evidence, $actor, $payload) {
                $item = EmergencyRequest::whereKey($item->id)->lockForUpdate()->first();
                $from = $item->status;
                $next = null;
                $label = '';

                switch ($action) {
                    case 'VERIFY_COMPLETENESS':
                        if ($roleId !== 'verifikator' || $from !== 'DIAJUKAN') {
                            return $this->error(403, 'Hanya Verifikator yang dapat memverifikasi kelengkapan tiket berstatus Diajukan.');
                        }
                        $next = 'PERSETUJUAN_INSTANSI';
                        $label = 'Verifikasi kelengkapan oleh Verifikator';
                        break;

                    case 'APPROVE_INSTANSI':
                        if ($roleId !== 'admin_instansi' || $from !== 'PERSETUJUAN_INSTANSI') {
                            return $this->error(403, 'Hanya Admin Instansi yang dapat menyetujui kesiapan sumber daya tingkat 1.');
                        }
                        $next = 'KEPUTUSAN_KOORDINATOR';
                        $label = 'Persetujuan Admin Instansi (Tk. 1)';
                        break;

                    case 'APPROVE_KOORDINATOR':
                        if (!in_array($roleId, ['koordinator', 'admin_ulin'], true) || $from !== 'KEPUTUSAN_KOORDINATOR') {
                            return $this->error(403, 'Hanya Koordinator atau Admin ULIN yang dapat menetapkan keputusan akhir.');
                        }
                        if ($item->requested_resource_id && $item->requested_qty > 0) {
                            $resource = Resource::whereKey($item->requested_resource_id)->first();
                            if ($resource) {
                                $changed = Resource::whereKey($resource->id)
                                    ->where('stock', '>=', $item->requested_qty)
                                    ->decrement('stock', $item->requested_qty);
                                if ($changed === 0) {
                                    $resource->refresh();
                                    return $this->error(409, "Stok {$resource->name} tidak mencukupi (tersedia {$resource->stock} {$resource->unit}, dibutuhkan {$item->requested_qty}).");
                                }
                            }
                        }
                        $team = trim((string) ($payload['assignedTeam'] ?? ''));
                        $item->assigned_team = $team !== '' ? $team : 'Tim Lapangan '.($item->lead_agency ?: 'BPBD Kota Samarinda');
                        $next = 'DITUGASKAN';
                        $label = "Disetujui Koordinator dan ditugaskan ke {$item->assigned_team}";
                        break;

                    case 'REQUEST_REVISION':
                        if (!in_array($roleId, ['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'], true)
                            || !in_array($from, ['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'], true)) {
                            return $this->error(403, 'Status atau peran tidak diizinkan meminta revisi.');
                        }
                        if (mb_strlen($note) < 8) {
                            return $this->error(400, 'Tuliskan catatan revisi minimal 8 karakter.');
                        }
                        $next = 'PERLU_REVISI';
                        $label = 'Diminta revisi data';
                        break;

                    case 'REJECT':
                        if (!in_array($roleId, ['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'], true)
                            || !in_array($from, ['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'], true)) {
                            return $this->error(403, 'Status atau peran tidak diizinkan menolak permohonan.');
                        }
                        if (mb_strlen($note) < 8) {
                            return $this->error(400, 'Penolakan wajib disertai alasan minimal 8 karakter.');
                        }
                        $item->rejection_reason = $note;
                        $next = 'DITOLAK';
                        $label = 'Permohonan ditolak';
                        break;

                    case 'RESUBMIT':
                        if ($roleId !== 'warga' || $from !== 'PERLU_REVISI') {
                            return $this->error(403, 'Hanya Warga yang dapat mengirim ulang permohonan Perlu Revisi.');
                        }
                        if (mb_strlen($note) < 6) {
                            return $this->error(400, 'Sertakan catatan perbaikan data sebelum mengirim ulang.');
                        }
                        if (!empty($payload['updatedAddress']) && mb_strlen(trim($payload['updatedAddress'])) >= 5) {
                            $item->address = trim($payload['updatedAddress']);
                        }
                        $next = 'DIAJUKAN';
                        $label = 'Data diperbaiki dan dikirim ulang';
                        break;

                    case 'SUBMIT_EVIDENCE':
                        if ($roleId !== 'petugas' || $from !== 'DITUGASKAN') {
                            return $this->error(403, 'Hanya Petugas yang dapat mengunggah bukti pada tiket Ditugaskan.');
                        }
                        if (empty($evidence['imageUrl'])) {
                            return $this->error(400, 'Bukti pelaksanaan (PDF/JPG/PNG) wajib dilampirkan.');
                        }
                        if (empty($evidence['caption']) || mb_strlen(trim($evidence['caption'])) < 8) {
                            return $this->error(400, 'Tambahkan keterangan hasil pelaksanaan minimal 8 karakter.');
                        }
                        $item->evidence_photo_path = $evidence['imageUrl'];
                        $item->evidence_note = trim($evidence['caption']);
                        $item->evidence_uploaded_by = $actor;
                        $item->evidence_uploaded_at = now();
                        $next = 'VERIFIKASI_BUKTI';
                        $label = 'Bukti pelaksanaan diunggah';
                        break;

                    case 'VERIFY_EVIDENCE':
                        if (!in_array($roleId, ['verifikator', 'admin_ulin'], true) || $from !== 'VERIFIKASI_BUKTI') {
                            return $this->error(403, 'Penutupan laporan wajib melalui verifikasi bukti oleh Verifikator.');
                        }
                        $next = 'SELESAI';
                        $label = 'Bukti diverifikasi dan laporan ditutup';
                        break;

                    case 'REOPEN':
                        if (!in_array($roleId, ['verifikator', 'warga', 'koordinator', 'admin_ulin'], true) || $from !== 'VERIFIKASI_BUKTI') {
                            return $this->error(403, 'Pengembalian tindak lanjut hanya tersedia saat tahap verifikasi bukti.');
                        }
                        if (mb_strlen($note) < 8) {
                            return $this->error(400, 'Jelaskan alasan pengembalian tindak lanjut minimal 8 karakter.');
                        }
                        $next = 'DITUGASKAN';
                        $label = 'Tindak lanjut dikembalikan untuk perbaikan';
                        break;

                    default:
                        return $this->error(400, "Aksi '{$action}' tidak didukung.");
                }

                $item->status = $next;
                $item->save();
                $item->auditLogs()->create([
                    'actor_name' => $actor,
                    'actor_role' => self::ROLES[$roleId]['label'],
                    'action' => $label,
                    'from_status' => $from,
                    'to_status' => $next,
                    'note' => $note !== '' ? $note : ($evidence['caption'] ?? 'Diproses sesuai prosedur ULIN.'),
                    'created_at' => now(),
                ]);

                $item->load(['requestedResource', 'auditLogs']);

                return ['status' => 200, 'body' => [
                    'request' => $item->toApiArray(),
                    'resources' => Resource::orderBy('id')->get()->map(fn ($r) => $r->toApiArray())->all(),
                ]];
            });
        } catch (\Throwable $e) {
            return $this->error(
                500,
                config('app.debug')
                    ? 'Transisi gagal: '.$e->getMessage()
                    : 'Terjadi kesalahan saat memproses transisi.'
            );
        }
    }

    private function error(int $status, string $message): array
    {
        return ['status' => $status, 'body' => ['error' => $message]];
    }
}
