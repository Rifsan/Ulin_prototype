<?php

namespace App\Services;

use Carbon\Carbon;

/**
 * Port 1:1 dari resiligov/src/lib/workflow.js:
 * calculateUrgency, getSlaInfo, maskName, maskPhone.
 */
class UrgencyCalculator
{
    public const CATEGORIES = [
        'EVAKUASI' => ['label' => 'Evakuasi & Ruang Aman', 'baseScore' => 45],
        'LOGISTIK' => ['label' => 'Logistik & Kesehatan Darurat', 'baseScore' => 34],
        'PEMULIHAN' => ['label' => 'Pemulihan Akses & Fasilitas', 'baseScore' => 28],
        'SURAT' => ['label' => 'Surat & Dispensasi Darurat', 'baseScore' => 16],
    ];

    public const SEVERITY_BONUS = ['sedang' => 0, 'tinggi' => 16, 'darurat' => 30];

    public static function calculateUrgency(?string $category = 'LOGISTIK', int $affectedCount = 1, array $vulnerableGroups = [], ?string $severity = 'sedang'): array
    {
        $cat = self::CATEGORIES[$category] ?? self::CATEGORIES['LOGISTIK'];
        $severity = array_key_exists($severity ?? '', self::SEVERITY_BONUS) ? $severity : 'sedang';
        $bonus = self::SEVERITY_BONUS[$severity];
        $count = max(1, $affectedCount);

        $score = $cat['baseScore'] + $bonus;
        $reasons = ["Jenis layanan {$cat['label']} (+{$cat['baseScore']})"];
        if ($bonus > 0) {
            $reasons[] = "Tingkat keparahan {$severity} (+{$bonus})";
        }
        $peopleBonus = $count >= 50 ? 20 : ($count >= 15 ? 14 : ($count >= 5 ? 8 : 3));
        $score += $peopleBonus;
        $reasons[] = "{$count} jiwa terdampak (+{$peopleBonus})";

        if (count($vulnerableGroups) > 0) {
            $vBonus = min(20, count($vulnerableGroups) * 7);
            $score += $vBonus;
            $reasons[] = count($vulnerableGroups)." kelompok rentan (+{$vBonus})";
        }

        $score = min(100, $score);
        if ($score >= 75) {
            return ['score' => $score, 'level' => 'KRITIS', 'label' => 'Kritis', 'slaHours' => 4, 'badgeClass' => 'badge-danger', 'barColor' => '#b91c1c', 'reasons' => $reasons];
        }
        if ($score >= 52) {
            return ['score' => $score, 'level' => 'TINGGI', 'label' => 'Tinggi', 'slaHours' => 12, 'badgeClass' => 'badge-warning', 'barColor' => '#d97706', 'reasons' => $reasons];
        }
        return ['score' => $score, 'level' => 'SEDANG', 'label' => 'Sedang', 'slaHours' => 24, 'badgeClass' => 'badge-info', 'barColor' => '#0284c7', 'reasons' => $reasons];
    }

    public static function getSlaInfo($createdAt, ?int $slaHours, ?string $status): array
    {
        if ($status === 'SELESAI') {
            return ['label' => 'Selesai', 'overdue' => false, 'urgent' => false, 'remainingHours' => 0];
        }
        if ($status === 'DITOLAK') {
            return ['label' => 'Ditutup', 'overdue' => false, 'urgent' => false, 'remainingHours' => 0];
        }
        $due = Carbon::parse($createdAt)->addHours($slaHours ?: 24);
        $diffHours = now()->diffInMinutes($due, false) / 60;

        if ($diffHours < 0) {
            $late = abs($diffHours);
            return [
                'label' => $late >= 1 ? 'Lewat SLA '.round($late).' jam' : 'Lewat SLA '.max(1, round($late * 60)).' mnt',
                'overdue' => true, 'urgent' => true, 'remainingHours' => $diffHours,
            ];
        }
        if ($diffHours <= 2) {
            return ['label' => 'Sisa '.max(1, round($diffHours * 60)).' mnt', 'overdue' => false, 'urgent' => true, 'remainingHours' => $diffHours];
        }
        return ['label' => 'Sisa '.round($diffHours).' jam', 'overdue' => false, 'urgent' => false, 'remainingHours' => $diffHours];
    }

    public static function maskName(?string $fullName = ''): string
    {
        $trimmed = trim((string) $fullName);
        if ($trimmed === '') {
            return 'Warga';
        }
        return collect(preg_split('/\s+/', $trimmed))
            ->map(fn ($part) => mb_strlen($part) <= 2
                ? mb_substr($part, 0, 1).'*'
                : mb_substr($part, 0, 1).str_repeat('*', min(4, mb_strlen($part) - 1)))
            ->implode(' ');
    }

    public static function maskPhone(?string $phone = ''): string
    {
        $digits = preg_replace('/\D/', '', (string) $phone);
        if (strlen($digits) < 6) {
            return '08**-****-****';
        }
        return substr($digits, 0, 4).'-****-'.substr($digits, -3);
    }
}
