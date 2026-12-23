<?php

namespace App\Services;

use App\Models\EmergencyRequest;
use App\Models\Resource;
use Illuminate\Support\Facades\DB;

/**
 * Transisi workflow multi-level, port dari POST /api/requests/:id/transition
 * di prototype Express. Semua perubahan + audit log + pengurangan stok
 * berjalan dalam satu DB::transaction (stok pakai decrement atomik bersyarat WHERE stock >= qty).
 */
class WorkflowService
{
    public const ROLES = [
        'warga' => ['label' => 'Warga / Pemohon', 'actorName' => 'Warga Pelapor'],
        'kelurahan' => ['label' => 'Operator Kelurahan (L1)', 'actorName' => 'Siti Rahma (Kel. Sukamaju)'],
        'bpbd' => ['label' => 'Verifikator BPBD / Dinas (L2)', 'actorName' => 'Hendra Wijaya (BPBD Kota)'],
        'petugas' => ['label' => 'Petugas Lapangan', 'actorName' => 'Tim Reaksi Cepat Alpha'],
        'pimpinan' => ['label' => 'Pimpinan / Publik', 'actorName' => 'Kepala Pelaksana BPBD'],
        'admin' => ['label' => 'Administrator Sistem', 'actorName' => 'Administrator ResiliGov'],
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
                    case 'VERIFY_L1':
                        if ($roleId !== 'kelurahan' || $from !== 'DIAJUKAN') {
                            return $this->error(403, 'Hanya Operator Kelurahan (L1) yang dapat memverifikasi tiket berstatus Diajukan.');
                        }
                        $next = 'PERSETUJUAN_L2';
                        $label = 'Diverifikasi & diteruskan ke BPBD';
                        break;

                    case 'REQUEST_REVISION':
                        if (!in_array($roleId, ['kelurahan', 'bpbd']) || !in_array($from, ['DIAJUKAN', 'PERSETUJUAN_L2'])) {
                            return $this->error(403, 'Status atau peran tidak diizinkan meminta revisi.');
                        }
                        if (mb_strlen($note) < 8) {
                            return $this->error(400, 'Tuliskan alasan/detail revisi minimal 8 karakter.');
                        }
                        $next = 'PERLU_REVISI';
                        $label = 'Diminta revisi data';
                        break;

                    case 'REJECT':
                        if (!in_array($roleId, ['kelurahan', 'bpbd']) || !in_array($from, ['DIAJUKAN', 'PERSETUJUAN_L2'])) {
                            return $this->error(403, 'Status atau peran tidak diizinkan menolak tiket.');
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
                            return $this->error(403, 'Hanya Warga yang dapat mengirim ulang tiket Perlu Revisi.');
                        }
                        if (mb_strlen($note) < 6) {
                            return $this->error(400, 'Sertakan catatan perbaikan data sebelum mengirim ulang.');
                        }
                        if (!empty($payload['updatedAddress']) && mb_strlen(trim($payload['updatedAddress'])) >= 5) {
                            $item->address = trim($payload['updatedAddress']);
                        }
                        $next = 'DIAJUKAN';
                        $label = 'Data diperbaiki & dikirim ulang';
                        break;

                    case 'APPROVE_L2':
                        if ($roleId !== 'bpbd' || $from !== 'PERSETUJUAN_L2') {
                            return $this->error(403, 'Hanya Verifikator BPBD (L2) yang dapat menyetujui tiket ini.');
                        }
                        if (empty($payload['assignedTeam'])) {
                            return $this->error(400, 'Pilih tim petugas lapangan yang ditugaskan.');
                        }
                        if ($item->requested_resource_id && $item->requested_qty > 0) {
                            $resource = Resource::whereKey($item->requested_resource_id)->first();
                            if ($resource) {
                                // Decrement atomik bersyarat (aman di SQLite,
                                // lockForUpdate tidak mengunci baris di sana).
                                $changed = Resource::whereKey($resource->id)
                                    ->where('stock', '>=', $item->requested_qty)
                                    ->decrement('stock', $item->requested_qty);
                                if ($changed === 0) {
                                    $resource->refresh();
                                    return $this->error(409, "Stok {$resource->name} tidak mencukupi (tersedia {$resource->stock} {$resource->unit}, dibutuhkan {$item->requested_qty}).");
                                }
                            }
                        }
                        $item->assigned_team = $payload['assignedTeam'];
                        $next = 'DITUGASKAN';
                        $label = "Disetujui & ditugaskan ke {$payload['assignedTeam']}";
                        break;

                    case 'SUBMIT_EVIDENCE':
                        if ($roleId !== 'petugas' || $from !== 'DITUGASKAN') {
                            return $this->error(403, 'Hanya Petugas Lapangan yang dapat mengunggah bukti untuk tiket Ditugaskan.');
                        }
                        if (empty($evidence['imageUrl'])) {
                            return $this->error(400, 'Bukti foto pelaksanaan wajib dilampirkan.');
                        }
                        if (empty($evidence['caption']) || mb_strlen(trim($evidence['caption'])) < 8) {
                            return $this->error(400, 'Tambahkan keterangan hasil pelaksanaan minimal 8 karakter.');
                        }
                        $item->evidence_photo_path = $evidence['imageUrl'];
                        $item->evidence_note = trim($evidence['caption']);
                        $item->evidence_uploaded_by = $actor;
                        $item->evidence_uploaded_at = now();
                        $next = 'MENUNGGU_KONFIRMASI';
                        $label = 'Bukti pelaksanaan diunggah';
                        break;

                    case 'CONFIRM_DONE':
                        if ($roleId !== 'warga' || $from !== 'MENUNGGU_KONFIRMASI') {
                            return $this->error(403, 'Konfirmasi selesai hanya dapat dilakukan Warga setelah bukti diunggah.');
                        }
                        $next = 'SELESAI';
                        $label = 'Dikonfirmasi selesai oleh warga';
                        break;

                    case 'REOPEN':
                        if ($roleId !== 'warga' || $from !== 'MENUNGGU_KONFIRMASI') {
                            return $this->error(403, 'Pembukaan ulang hanya tersedia saat menunggu konfirmasi warga.');
                        }
                        if (mb_strlen($note) < 8) {
                            return $this->error(400, 'Jelaskan mengapa bantuan/layanan belum sesuai (minimal 8 karakter).');
                        }
                        $next = 'DITUGASKAN';
                        $label = 'Dibuka ulang oleh warga — perlu tindak lanjut';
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
                    'note' => $note !== '' ? $note : ($evidence['caption'] ?? 'Diproses sesuai prosedur standar.'),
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
