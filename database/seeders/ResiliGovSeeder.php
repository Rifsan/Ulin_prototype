<?php

namespace Database\Seeders;

use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Data awal ULIN (Kota Samarinda).
 * Timestamp disimpan sebagai offset jam relatif agar indikator SLA selalu segar
 * setiap migrate:fresh --seed atau POST /api/reset.
 */
class ResiliGovSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(self::SEED_JSON, true);

        $resourceIds = [];
        foreach ($data['resources'] as $r) {
            $resource = Resource::create([
                'code' => $r['id'],
                'name' => $r['name'],
                'unit' => $r['unit'],
                'stock' => $r['stock'],
                'capacity' => $r['capacity'],
                'location' => $r['location'],
            ]);
            $resource->forceFill([
                'created_at' => now()->subMinutes((int) round($r['updatedHoursAgo'] * 60)),
                'updated_at' => now()->subMinutes((int) round($r['updatedHoursAgo'] * 60)),
            ])->save();
            $resourceIds[$r['id']] = $resource->id;
        }

        foreach ($data['requests'] as $q) {
            $created = now()->subMinutes((int) round($q['createdHoursAgo'] * 60));
            $updated = now()->subMinutes((int) round($q['updatedHoursAgo'] * 60));
            $dueAt = isset($q['dueInHours'])
                ? now()->addMinutes((int) round($q['dueInHours'] * 60))
                : $created->copy()->addHours($q['urgency']['slaHours']);

            $item = EmergencyRequest::create([
                'ticket_code' => $q['id'],
                'title' => $q['title'],
                'category' => $q['category'],
                'disaster_type' => $q['disasterType'],
                'district' => $q['district'],
                'unit_name' => $q['unitName'] ?? null,
                'lead_agency' => $q['leadAgency'] ?? null,
                'supporting_agencies' => $q['supportingAgencies'] ?? [],
                'address' => $q['address'],
                'reporter_name' => $q['reporterName'],
                'reporter_phone' => $q['reporterPhone'],
                'affected_people' => $q['affectedCount'],
                'vulnerable_groups' => $q['vulnerableGroups'],
                'severity' => $q['severity'],
                'description' => $q['description'],
                'requested_resource_id' => isset($q['resourceRequest']['resourceId'])
                    ? ($resourceIds[$q['resourceRequest']['resourceId']] ?? null) : null,
                'requested_qty' => $q['resourceRequest']['quantity'] ?? null,
                'urgency_level' => $q['urgency']['level'],
                'urgency_score' => $q['urgency']['score'],
                'urgency_reasons' => $q['urgency']['reasons'],
                'sla_hours' => $q['urgency']['slaHours'],
                'due_at' => $dueAt,
                'status' => $q['status'],
                'assigned_team' => $q['assignedTeam'],
                'evidence_photo_path' => $q['evidence']['imageUrl'] ?? null,
                'evidence_note' => $q['evidence']['caption'] ?? null,
                'evidence_uploaded_by' => $q['evidence']['uploadedBy'] ?? null,
                'evidence_uploaded_at' => isset($q['evidence']['uploadedHoursAgo'])
                    ? now()->subMinutes((int) round($q['evidence']['uploadedHoursAgo'] * 60)) : null,
            ]);
            $item->forceFill(['created_at' => $created, 'updated_at' => $updated])->save();

            $prev = null;
            foreach ($q['auditTrail'] as $a) {
                $item->auditLogs()->create([
                    'actor_name' => $a['actor'],
                    'actor_role' => $a['role'],
                    'action' => $a['action'],
                    'from_status' => $prev,
                    'to_status' => $a['status'],
                    'note' => $a['note'],
                    'created_at' => now()->subMinutes((int) round($a['hoursAgo'] * 60)),
                ]);
                $prev = $a['status'];
            }
        }

        // Seed 6 akun demo ULIN (sandi: ulin2026)
        $demoUsers = [
            ['name' => 'Dina Pratiwi', 'username' => 'dina', 'email' => 'dina@ulin.samarinda.go.id', 'role' => 'warga'],
            ['name' => 'Arif Wibowo', 'username' => 'arif', 'email' => 'arif@ulin.samarinda.go.id', 'role' => 'petugas'],
            ['name' => 'Rina Mahendra', 'username' => 'rina', 'email' => 'rina@ulin.samarinda.go.id', 'role' => 'verifikator'],
            ['name' => 'Bapak Satria', 'username' => 'satria', 'email' => 'satria@ulin.samarinda.go.id', 'role' => 'admin_instansi'],
            ['name' => 'Ibu Ratna', 'username' => 'ratna', 'email' => 'ratna@ulin.samarinda.go.id', 'role' => 'koordinator'],
            ['name' => 'Ibu Ratna (Admin ULIN)', 'username' => 'admin', 'email' => 'admin@ulin.samarinda.go.id', 'role' => 'admin_ulin'],
        ];
        foreach ($demoUsers as $u) {
            User::updateOrCreate(
                ['email' => $u['email']],
                [
                    'name' => $u['name'],
                    'username' => $u['username'],
                    'password' => 'ulin2026',
                    'role' => $u['role'],
                    'provider' => null,
                ]
            );
        }
    }

    private const SEED_JSON = <<<'JSON'
{
 "resources": [
  {
   "id": "RES-MASK",
   "name": "Masker N95 / Kesehatan",
   "unit": "boks (50 pcs)",
   "stock": 140,
   "capacity": 200,
   "location": "Gudang BPBD Kota Samarinda",
   "updatedHoursAgo": 1.2
  },
  {
   "id": "RES-HEPA",
   "name": "Unit Filter Udara HEPA",
   "unit": "unit",
   "stock": 6,
   "capacity": 24,
   "location": "Posko Dinkes Samarinda",
   "updatedHoursAgo": 1.5
  },
  {
   "id": "RES-WATER",
   "name": "Air Bersih Siap Konsumsi",
   "unit": "jerigen (20L)",
   "stock": 64,
   "capacity": 150,
   "location": "Depo PDAM Samarinda",
   "updatedHoursAgo": 2.1
  },
  {
   "id": "RES-FOOD",
   "name": "Paket Pangan Darurat",
   "unit": "paket",
   "stock": 32,
   "capacity": 160,
   "location": "Gudang Logistik Samarinda Ulu",
   "updatedHoursAgo": 3.0
  },
  {
   "id": "RES-TENT",
   "name": "Tenda Pengungsian Keluarga",
   "unit": "unit",
   "stock": 9,
   "capacity": 30,
   "location": "Posko Sungai Pinang",
   "updatedHoursAgo": 4.0
  }
 ],
 "requests": [
  {
   "id": "ULIN-0151",
   "title": "Ruang aman berfilter udara",
   "category": "EVAKUASI",
   "disasterType": "Kabut Asap",
   "district": "Gedung Rektorat",
   "unitName": "Unit Sarana dan Prasarana",
   "leadAgency": "BPBD Kota Samarinda",
   "supportingAgencies": ["Dinkes Samarinda", "Dishub Samarinda"],
   "address": "Gedung Rektorat Lt. 2 (Ruang B-201 dan B-203), Kota Samarinda",
   "reporterName": "Dina Pratiwi",
   "reporterPhone": "081255001151",
   "affectedCount": 120,
   "vulnerableGroups": ["lansia", "balita"],
   "severity": "darurat",
   "description": "Penambahan 2 ruang aman berfilter HEPA dan 200 masker N95 diperlukan untuk 120 mahasiswa dan staf yang terdampak kabut asap berat.",
   "resourceRequest": {
    "resourceId": "RES-MASK",
    "quantity": 4
   },
   "urgency": {
    "score": 95,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "reasons": [
     "Jenis layanan Evakuasi & Ruang Aman (+45)",
     "Tingkat keparahan darurat (+30)",
     "120 jiwa terdampak (+20)"
    ]
   },
   "dueInHours": 3.0,
   "status": "KEPUTUSAN_KOORDINATOR",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "actor": "Dina Pratiwi",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Permohonan darurat diterima.",
     "hoursAgo": 4.0
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Verifikasi",
     "status": "PERSETUJUAN_INSTANSI",
     "note": "Lokasi dan kebutuhan terverifikasi.",
     "hoursAgo": 3.4
    },
    {
     "actor": "Bapak Satria",
     "role": "Admin Instansi",
     "action": "Persetujuan Admin Instansi",
     "status": "KEPUTUSAN_KOORDINATOR",
     "note": "Ruang dan stok tersedia.",
     "hoursAgo": 2.8
    }
   ],
   "createdHoursAgo": 4.0,
   "updatedHoursAgo": 2.8
  },
  {
   "id": "ULIN-0152",
   "title": "Evakuasi lansia akibat genangan tinggi RT 04",
   "category": "EVAKUASI",
   "disasterType": "Banjir",
   "district": "Kel. Sungai Pinang",
   "unitName": "Posko Warga RT 04 Sungai Pinang",
   "leadAgency": "BPBD Kota Samarinda",
   "supportingAgencies": ["Damkar Kota Samarinda", "Dinkes Samarinda"],
   "address": "Jl. D.I. Panjaitan RT 04, Kel. Sungai Pinang, Kota Samarinda",
   "reporterName": "Hendra Saputra",
   "reporterPhone": "081234567890",
   "affectedCount": 14,
   "vulnerableGroups": ["lansia", "balita"],
   "severity": "darurat",
   "description": "Air masuk ke rumah warga dengan ketinggian sekitar 80 cm dan arus cukup deras. Tiga lansia membutuhkan perahu karet menuju balai warga.",
   "resourceRequest": null,
   "urgency": {
    "score": 97,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "reasons": [
     "Jenis layanan Evakuasi & Ruang Aman (+45)",
     "Tingkat keparahan darurat (+30)",
     "14 jiwa terdampak (+8)",
     "2 kelompok rentan (+14)"
    ]
   },
   "dueInHours": 2.5,
   "status": "DIAJUKAN",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "actor": "Hendra Saputra",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Laporan genangan tinggi dengan kelompok rentan lansia dan balita.",
     "hoursAgo": 1.1
    }
   ],
   "createdHoursAgo": 1.1,
   "updatedHoursAgo": 1.1
  },
  {
   "id": "ULIN-0153",
   "title": "Distribusi 2 unit filter udara HEPA untuk klinik",
   "category": "LOGISTIK",
   "disasterType": "Kabut Asap",
   "district": "Kel. Samarinda Ulu",
   "unitName": "Klinik Layanan Kampus",
   "leadAgency": "Dinas Kesehatan Samarinda",
   "supportingAgencies": ["BPBD Kota Samarinda"],
   "address": "Jl. Juanda No. 18, Kel. Samarinda Ulu, Kota Samarinda",
   "reporterName": "Nadia Kartika",
   "reporterPhone": "085611223344",
   "affectedCount": 65,
   "vulnerableGroups": ["balita", "lansia", "hamil"],
   "severity": "tinggi",
   "description": "Kualitas udara menurun sejak sore hari. Ruang tunggu klinik memerlukan filter HEPA tambahan untuk pasien rentan.",
   "resourceRequest": {
    "resourceId": "RES-HEPA",
    "quantity": 2
   },
   "urgency": {
    "score": 90,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "65 jiwa terdampak (+20)",
     "3 kelompok rentan (+20)"
    ]
   },
   "dueInHours": 1.8,
   "status": "PERSETUJUAN_INSTANSI",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "actor": "Nadia Kartika",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Permintaan 2 unit filter udara HEPA.",
     "hoursAgo": 2.4
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Verifikasi",
     "status": "PERSETUJUAN_INSTANSI",
     "note": "Dokumen dan kapasitas klinik tervalidasi.",
     "hoursAgo": 1.6
    }
   ],
   "createdHoursAgo": 2.4,
   "updatedHoursAgo": 1.6
  },
  {
   "id": "ULIN-0154",
   "title": "Distribusi 12 jerigen air bersih pascabanjir",
   "category": "LOGISTIK",
   "disasterType": "Banjir",
   "district": "Kel. Sungai Kunjang",
   "unitName": "Posko RW 03 Sungai Kunjang",
   "leadAgency": "PDAM Tirta Kencana Samarinda",
   "supportingAgencies": ["BPBD Kota Samarinda"],
   "address": "Halaman Balai RW 03, Jl. Slamet Riyadi, Kel. Sungai Kunjang",
   "reporterName": "Rizal Pratama",
   "reporterPhone": "081398765432",
   "affectedCount": 38,
   "vulnerableGroups": ["balita"],
   "severity": "tinggi",
   "description": "Air sumur warga keruh pascabanjir sehingga belum layak untuk kebutuhan memasak dan sanitasi balita.",
   "resourceRequest": {
    "resourceId": "RES-WATER",
    "quantity": 12
   },
   "urgency": {
    "score": 71,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "38 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "dueInHours": 5.0,
   "status": "DITUGASKAN",
   "assignedTeam": "Arif Wibowo · Tim PDAM 01",
   "evidence": null,
   "auditTrail": [
    {
     "actor": "Rizal Pratama",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Kebutuhan air bersih untuk 11 kepala keluarga.",
     "hoursAgo": 7.0
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Verifikasi",
     "status": "PERSETUJUAN_INSTANSI",
     "note": "Telah dikonfirmasi Ketua RW 03.",
     "hoursAgo": 5.2
    },
    {
     "actor": "Bapak Satria",
     "role": "Admin Instansi",
     "action": "Persetujuan Admin Instansi",
     "status": "KEPUTUSAN_KOORDINATOR",
     "note": "12 jerigen tersedia di Depo PDAM.",
     "hoursAgo": 4.1
    },
    {
     "actor": "Ibu Ratna",
     "role": "Koordinator",
     "action": "Disetujui Koordinator",
     "status": "DITUGASKAN",
     "note": "Ditugaskan kepada Arif Wibowo dan Tim PDAM 01.",
     "hoursAgo": 2.2
    }
   ],
   "createdHoursAgo": 7.0,
   "updatedHoursAgo": 2.2
  },
  {
   "id": "ULIN-0150",
   "title": "Penyaluran masker dan air bersih Posko Dahlia",
   "category": "LOGISTIK",
   "disasterType": "Kabut Asap",
   "district": "Kel. Loa Janan Ilir",
   "unitName": "Posko Warga Jl. Dahlia",
   "leadAgency": "BPBD Kota Samarinda",
   "supportingAgencies": ["Dinkes Samarinda"],
   "address": "Posko Bantuan Jl. Dahlia No. 7, Kel. Loa Janan Ilir",
   "reporterName": "Wulan Sari",
   "reporterPhone": "082144556677",
   "affectedCount": 28,
   "vulnerableGroups": ["lansia"],
   "severity": "tinggi",
   "description": "Warga di sekitar posko membutuhkan pasokan air bersih siap pakai dan masker kesehatan selama kabut asap.",
   "resourceRequest": {
    "resourceId": "RES-WATER",
    "quantity": 8
   },
   "urgency": {
    "score": 71,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "28 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "dueInHours": 2.5,
   "status": "VERIFIKASI_BUKTI",
   "assignedTeam": "Arif Wibowo · Unit Logistik 01",
   "evidence": {
    "imageUrl": "/images/evidence-aid.jpg",
    "caption": "Serah terima 8 jerigen air bersih dan masker kesehatan kepada perwakilan warga di Posko Jl. Dahlia.",
    "uploadedBy": "Arif Wibowo",
    "uploadedHoursAgo": 0.7
   },
   "auditTrail": [
    {
     "actor": "Wulan Sari",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Permintaan air bersih dan masker untuk 28 warga.",
     "hoursAgo": 9.5
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Verifikasi",
     "status": "PERSETUJUAN_INSTANSI",
     "note": "Lokasi posko aktif dan terverifikasi.",
     "hoursAgo": 6.4
    },
    {
     "actor": "Bapak Satria",
     "role": "Admin Instansi",
     "action": "Persetujuan Admin Instansi",
     "status": "KEPUTUSAN_KOORDINATOR",
     "note": "Stok tersedia untuk pengiriman.",
     "hoursAgo": 4.9
    },
    {
     "actor": "Ibu Ratna",
     "role": "Koordinator",
     "action": "Disetujui Koordinator",
     "status": "DITUGASKAN",
     "note": "Pengiriman dilakukan segera.",
     "hoursAgo": 3.5
    },
    {
     "actor": "Arif Wibowo",
     "role": "Petugas",
     "action": "Bukti pelaksanaan diunggah",
     "status": "VERIFIKASI_BUKTI",
     "note": "Foto serah terima telah diunggah, menunggu verifikasi bukti.",
     "hoursAgo": 0.7
    }
   ],
   "createdHoursAgo": 9.5,
   "updatedHoursAgo": 0.7
  },
  {
   "id": "ULIN-0149",
   "title": "Pembersihan pohon tumbang menutup akses Puskesmas",
   "category": "PEMULIHAN",
   "disasterType": "Angin Kencang / Pohon Tumbang",
   "district": "Kel. Palaran",
   "unitName": "Puskesmas Pembantu Palaran",
   "leadAgency": "Dinas PUPR Samarinda",
   "supportingAgencies": ["Dishub Samarinda", "Damkar Kota Samarinda"],
   "address": "Jl. Flamboyan Blok C, akses menuju Puskesmas Palaran",
   "reporterName": "Agus Setiawan",
   "reporterPhone": "085277889900",
   "affectedCount": 40,
   "vulnerableGroups": ["disabilitas"],
   "severity": "tinggi",
   "description": "Dahan besar pohon mangga tumbang setelah hujan deras dan menutup jalur kendaraan menuju Puskesmas pembantu.",
   "resourceRequest": null,
   "urgency": {
    "score": 65,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "reasons": [
     "Jenis layanan Pemulihan Akses & Fasilitas (+28)",
     "Tingkat keparahan tinggi (+16)",
     "40 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "dueInHours": -2.0,
   "status": "SELESAI",
   "assignedTeam": "Tim Sarana PUPR Samarinda",
   "evidence": {
    "imageUrl": "/images/evidence-road.jpg",
    "caption": "Tim PUPR memotong dahan tumbang dan membersihkan puing; jalur kendaraan kembali terbuka normal.",
    "uploadedBy": "Arif Wibowo",
    "uploadedHoursAgo": 11.4
   },
   "auditTrail": [
    {
     "actor": "Agus Setiawan",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Akses ambulans dan warga terhambat total.",
     "hoursAgo": 16.0
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Verifikasi",
     "status": "PERSETUJUAN_INSTANSI",
     "note": "Tidak ada kabel listrik putus.",
     "hoursAgo": 14.5
    },
    {
     "actor": "Bapak Satria",
     "role": "Admin Instansi",
     "action": "Persetujuan Admin Instansi",
     "status": "KEPUTUSAN_KOORDINATOR",
     "note": "Peralatan potong siap dikerahkan.",
     "hoursAgo": 13.8
    },
    {
     "actor": "Ibu Ratna",
     "role": "Koordinator",
     "action": "Disetujui Koordinator",
     "status": "DITUGASKAN",
     "note": "Diteruskan ke Tim Sarana PUPR Samarinda.",
     "hoursAgo": 13.2
    },
    {
     "actor": "Arif Wibowo",
     "role": "Petugas",
     "action": "Bukti pelaksanaan diunggah",
     "status": "VERIFIKASI_BUKTI",
     "note": "Jalan sudah dapat dilalui dua arah.",
     "hoursAgo": 11.4
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Bukti diverifikasi dan laporan ditutup",
     "status": "SELESAI",
     "note": "Foto bukti sesuai kondisi lapangan, tiket resmi ditutup.",
     "hoursAgo": 10.5
    }
   ],
   "createdHoursAgo": 16.0,
   "updatedHoursAgo": 10.5
  },
  {
   "id": "ULIN-0148",
   "title": "Surat keterangan terdampak kabut asap untuk dispensasi",
   "category": "SURAT",
   "disasterType": "Kabut Asap",
   "district": "Kel. Samarinda Ulu",
   "unitName": "Warga RT 02 Samarinda Ulu",
   "leadAgency": "BPBD Kota Samarinda",
   "supportingAgencies": ["Dinkes Samarinda"],
   "address": "Jl. M. Yamin No. 42 RT 02, Kel. Samarinda Ulu",
   "reporterName": "Dimas Saputra",
   "reporterPhone": "081900112233",
   "affectedCount": 4,
   "vulnerableGroups": ["balita"],
   "severity": "sedang",
   "description": "Mengajukan surat keterangan wilayah terdampak kabut asap untuk keperluan izin daring anak sekolah dan penyesuaian jam kerja.",
   "resourceRequest": null,
   "urgency": {
    "score": 26,
    "level": "SEDANG",
    "label": "Sedang",
    "slaHours": 24,
    "reasons": [
     "Jenis layanan Surat & Dispensasi Darurat (+16)",
     "4 jiwa terdampak (+3)",
     "1 kelompok rentan (+7)"
    ]
   },
   "dueInHours": 6.0,
   "status": "PERLU_REVISI",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "actor": "Dimas Saputra",
     "role": "Warga",
     "action": "Diajukan",
     "status": "DIAJUKAN",
     "note": "Membutuhkan surat keterangan terdampak asap.",
     "hoursAgo": 18.0
    },
    {
     "actor": "Rina Mahendra",
     "role": "Verifikator",
     "action": "Diminta revisi data",
     "status": "PERLU_REVISI",
     "note": "Lengkapi nama instansi/sekolah tujuan surat dan nomor RT/RW sesuai KTP.",
     "hoursAgo": 12.0
    }
   ],
   "createdHoursAgo": 18.0,
   "updatedHoursAgo": 12.0
  }
 ]
}
JSON;
}
