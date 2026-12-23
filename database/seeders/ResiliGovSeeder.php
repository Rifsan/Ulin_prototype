<?php

namespace Database\Seeders;

use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Data awal port dari resiligov/src/lib/seedData.js.
 * Timestamp disimpan sebagai offset jam relatif agar indikator SLA
 * selalu segar setiap migrate:fresh --seed / POST /api/reset.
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
            $item = EmergencyRequest::create([
                'ticket_code' => $q['id'],
                'title' => $q['title'],
                'category' => $q['category'],
                'disaster_type' => $q['disasterType'],
                'district' => $q['district'],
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

        // Seed 6 akun demo (password: resiligov2026) untuk Login & Admin Panel
        $demoUsers = [
            ['name' => 'Administrator ResiliGov', 'username' => 'admin', 'email' => 'admin@resiligov.go.id', 'role' => 'admin'],
            ['name' => 'Warga Pelapor', 'username' => 'warga', 'email' => 'warga@resiligov.go.id', 'role' => 'warga'],
            ['name' => 'Siti Rahma (Kel. Sukamaju)', 'username' => 'rahma', 'email' => 'rahma@resiligov.go.id', 'role' => 'kelurahan'],
            ['name' => 'Hendra Wijaya (BPBD Kota)', 'username' => 'hendra', 'email' => 'hendra@resiligov.go.id', 'role' => 'bpbd'],
            ['name' => 'Tim Reaksi Cepat Alpha', 'username' => 'timalpha', 'email' => 'timalpha@resiligov.go.id', 'role' => 'petugas'],
            ['name' => 'Kepala Pelaksana BPBD', 'username' => 'pimpinan', 'email' => 'pimpinan@resiligov.go.id', 'role' => 'pimpinan'],
        ];
        foreach ($demoUsers as $u) {
            User::updateOrCreate(
                ['email' => $u['email']],
                [
                    'name' => $u['name'],
                    'username' => $u['username'],
                    'password' => 'resiligov2026',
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
   "location": "Gudang Posko Induk Kota",
   "updatedHoursAgo": 2.0
  },
  {
   "id": "RES-WATER",
   "name": "Air Bersih Siap Konsumsi",
   "unit": "jerigen (20L)",
   "stock": 64,
   "capacity": 150,
   "location": "Depo PDAM & Posko Barat",
   "updatedHoursAgo": 1.5
  },
  {
   "id": "RES-FOOD",
   "name": "Paket Pangan Darurat",
   "unit": "paket",
   "stock": 32,
   "capacity": 160,
   "location": "Gudang Logistik Kecamatan",
   "updatedHoursAgo": 3.0
  },
  {
   "id": "RES-BLANKET",
   "name": "Selimut & Matras Lipat",
   "unit": "set",
   "stock": 85,
   "capacity": 120,
   "location": "Gudang Posko Induk Kota",
   "updatedHoursAgo": 6.0
  },
  {
   "id": "RES-TENT",
   "name": "Tenda Pengungsian Keluarga",
   "unit": "unit",
   "stock": 9,
   "capacity": 30,
   "location": "Gudang Utama BPBD",
   "updatedHoursAgo": 4.0
  }
 ],
 "requests": [
  {
   "id": "RGV-2026-001",
   "title": "Evakuasi 14 warga lansia & balita akibat genangan banjir 90 cm",
   "category": "EVAKUASI",
   "disasterType": "Banjir",
   "district": "Kel. Sukamaju",
   "address": "Jl. Kenanga Raya RT 04 / RW 02, dekat Mushola Al-Ikhlas",
   "reporterName": "Budi Santoso",
   "reporterPhone": "081234567890",
   "affectedCount": 14,
   "vulnerableGroups": [
    "lansia",
    "balita"
   ],
   "severity": "darurat",
   "description": "Air mulai masuk ke rumah warga sejak pukul 02.30 dini hari dan arus cukup deras. Tiga lansia kesulitan berjalan sehingga butuh perahu karet menuju Posko Balai Warga.",
   "resourceRequest": null,
   "urgency": {
    "score": 97,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "badgeClass": "badge-danger",
    "barColor": "#b91c1c",
    "reasons": [
     "Jenis layanan Evakuasi & Ruang Aman (+45)",
     "Tingkat keparahan darurat (+30)",
     "14 jiwa terdampak (+8)",
     "2 kelompok rentan (+14)"
    ]
   },
   "status": "DIAJUKAN",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "id": "AUD-001-1",
     "actor": "Budi Santoso",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Laporan darurat masuk dengan prioritas otomatis Kritis (SLA 4 jam).",
     "hoursAgo": 1.2
    }
   ],
   "createdHoursAgo": 1.2,
   "updatedHoursAgo": 1.2
  },
  {
   "id": "RGV-2026-002",
   "title": "Permintaan 25 boks masker N95 untuk warga terdampak kabut asap",
   "category": "LOGISTIK",
   "disasterType": "Kabut Asap",
   "district": "Kel. Cempaka Baru",
   "address": "Posko RW 05, Jl. Melati Barat No. 18",
   "reporterName": "Nadia Kartika",
   "reporterPhone": "085611223344",
   "affectedCount": 65,
   "vulnerableGroups": [
    "balita",
    "lansia",
    "hamil"
   ],
   "severity": "tinggi",
   "description": "Indeks kualitas udara memburuk sejak kemarin sore. Banyak anak sekolah, lansia, dan ibu hamil di RW 05 membutuhkan masker filtrasi tinggi untuk aktivitas darurat di luar rumah.",
   "resourceRequest": {
    "resourceId": "RES-MASK",
    "resourceName": "Masker N95 / Kesehatan",
    "quantity": 25,
    "unit": "boks (50 pcs)"
   },
   "urgency": {
    "score": 90,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "badgeClass": "badge-danger",
    "barColor": "#b91c1c",
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "65 jiwa terdampak (+20)",
     "3 kelompok rentan (+20)"
    ]
   },
   "status": "PERSETUJUAN_L2",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "id": "AUD-002-1",
     "actor": "Nadia Kartika",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Melampirkan jumlah kebutuhan warga RW 05 terdampak asap pekat.",
     "hoursAgo": 5.4
    },
    {
     "id": "AUD-002-2",
     "actor": "Siti Rahma (Kel. Cempaka Baru)",
     "role": "Operator Kelurahan (L1)",
     "action": "Diverifikasi & diteruskan ke BPBD",
     "status": "PERSETUJUAN_L2",
     "note": "Data RT/RW valid. Kondisi udara memang pekat, direkomendasikan alokasi segera.",
     "hoursAgo": 3.1
    }
   ],
   "createdHoursAgo": 5.4,
   "updatedHoursAgo": 3.1
  },
  {
   "id": "RGV-2026-003",
   "title": "Distribusi 12 jerigen air bersih untuk sumur warga yang keruh pascabanjir",
   "category": "LOGISTIK",
   "disasterType": "Banjir",
   "district": "Kel. Karanganyar",
   "address": "Halaman Balai RW 03, Jl. Anggrek Timur",
   "reporterName": "Rizal Pratama",
   "reporterPhone": "081398765432",
   "affectedCount": 38,
   "vulnerableGroups": [
    "balita"
   ],
   "severity": "tinggi",
   "description": "Air sumur warga tercampur lumpur pascabanjir dua hari lalu sehingga belum layak digunakan untuk memasak dan kebutuhan sanitasi balita.",
   "resourceRequest": {
    "resourceId": "RES-WATER",
    "resourceName": "Air Bersih Siap Konsumsi",
    "quantity": 12,
    "unit": "jerigen (20L)"
   },
   "urgency": {
    "score": 71,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "badgeClass": "badge-warning",
    "barColor": "#d97706",
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "38 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "status": "DITUGASKAN",
   "assignedTeam": "Unit Logistik & Kesehatan 01",
   "evidence": null,
   "auditTrail": [
    {
     "id": "AUD-003-1",
     "actor": "Rizal Pratama",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Kebutuhan mendesak air bersih untuk 11 kepala keluarga.",
     "hoursAgo": 7.0
    },
    {
     "id": "AUD-003-2",
     "actor": "Siti Rahma (Kel. Karanganyar)",
     "role": "Operator Kelurahan (L1)",
     "action": "Diverifikasi & diteruskan ke BPBD",
     "status": "PERSETUJUAN_L2",
     "note": "Telah dikonfirmasi Ketua RW 03, sumur warga benar keruh.",
     "hoursAgo": 4.5
    },
    {
     "id": "AUD-003-3",
     "actor": "Hendra Wijaya (BPBD Kota)",
     "role": "Verifikator BPBD / Dinas (L2)",
     "action": "Disetujui & ditugaskan",
     "status": "DITUGASKAN",
     "note": "12 jerigen air bersih dialokasikan dari Depo Barat. Ditugaskan ke Unit Logistik 01.",
     "hoursAgo": 2.2
    }
   ],
   "createdHoursAgo": 7.0,
   "updatedHoursAgo": 2.2
  },
  {
   "id": "RGV-2026-004",
   "title": "Penyaluran air bersih & masker untuk Posko Warga Jl. Dahlia",
   "category": "LOGISTIK",
   "disasterType": "Kabut Asap",
   "district": "Kel. Harapan Jaya",
   "address": "Posko Bantuan Air Bersih, Jl. Dahlia No. 7",
   "reporterName": "Wulan Sari",
   "reporterPhone": "082144556677",
   "affectedCount": 28,
   "vulnerableGroups": [
    "lansia"
   ],
   "severity": "tinggi",
   "description": "Warga di sekitar posko membutuhkan pasokan air bersih siap pakai dan masker kesehatan karena dampak asap tipis dan pasokan air terganggu.",
   "resourceRequest": {
    "resourceId": "RES-WATER",
    "resourceName": "Air Bersih Siap Konsumsi",
    "quantity": 8,
    "unit": "jerigen (20L)"
   },
   "urgency": {
    "score": 71,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "badgeClass": "badge-warning",
    "barColor": "#d97706",
    "reasons": [
     "Jenis layanan Logistik & Kesehatan Darurat (+34)",
     "Tingkat keparahan tinggi (+16)",
     "28 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "status": "MENUNGGU_KONFIRMASI",
   "assignedTeam": "Unit Logistik & Kesehatan 01",
   "evidence": {
    "imageUrl": "/images/evidence-aid.jpg",
    "caption": "Serah terima 8 jerigen air bersih dan masker kesehatan kepada perwakilan warga di Posko Jl. Dahlia.",
    "uploadedBy": "Unit Logistik & Kesehatan 01",
    "uploadedHoursAgo": 0.8
   },
   "auditTrail": [
    {
     "id": "AUD-004-1",
     "actor": "Wulan Sari",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Permintaan air bersih dan masker untuk 28 warga.",
     "hoursAgo": 9.5
    },
    {
     "id": "AUD-004-2",
     "actor": "Operator Kel. Harapan Jaya",
     "role": "Operator Kelurahan (L1)",
     "action": "Diverifikasi & diteruskan ke BPBD",
     "status": "PERSETUJUAN_L2",
     "note": "Lokasi posko aktif dan terverifikasi.",
     "hoursAgo": 6.2
    },
    {
     "id": "AUD-004-3",
     "actor": "Hendra Wijaya (BPBD Kota)",
     "role": "Verifikator BPBD / Dinas (L2)",
     "action": "Disetujui & ditugaskan",
     "status": "DITUGASKAN",
     "note": "Stok tersedia, pengiriman dilakukan siang ini.",
     "hoursAgo": 3.8
    },
    {
     "id": "AUD-004-4",
     "actor": "Unit Logistik & Kesehatan 01",
     "role": "Petugas Lapangan",
     "action": "Bukti pelaksanaan diunggah",
     "status": "MENUNGGU_KONFIRMASI",
     "note": "Seluruh paket diserahkan langsung ke ibu-ibu koordinator posko. Menunggu konfirmasi warga.",
     "hoursAgo": 0.8
    }
   ],
   "createdHoursAgo": 9.5,
   "updatedHoursAgo": 0.8
  },
  {
   "id": "RGV-2026-005",
   "title": "Pembersihan pohon tumbang menutup akses utama Perumahan Mekar",
   "category": "PEMULIHAN",
   "disasterType": "Angin Kencang / Pohon Tumbang",
   "district": "Kel. Mekar Sari",
   "address": "Jl. Flamboyan Blok C, akses menuju Puskesmas",
   "reporterName": "Agus Setiawan",
   "reporterPhone": "085277889900",
   "affectedCount": 40,
   "vulnerableGroups": [
    "disabilitas"
   ],
   "severity": "tinggi",
   "description": "Dahan besar pohon mangga tumbang setelah hujan deras dan menutup total jalur kendaraan menuju Puskesmas pembantu.",
   "resourceRequest": null,
   "urgency": {
    "score": 65,
    "level": "TINGGI",
    "label": "Tinggi",
    "slaHours": 12,
    "badgeClass": "badge-warning",
    "barColor": "#d97706",
    "reasons": [
     "Jenis layanan Pemulihan Akses & Fasilitas (+28)",
     "Tingkat keparahan tinggi (+16)",
     "40 jiwa terdampak (+14)",
     "1 kelompok rentan (+7)"
    ]
   },
   "status": "SELESAI",
   "assignedTeam": "Tim Sarana & Pemulihan PU",
   "evidence": {
    "imageUrl": "/images/evidence-road.jpg",
    "caption": "Tim PU memotong dahan tumbang dan membersihkan puing; jalur kendaraan ke Puskesmas kembali terbuka normal.",
    "uploadedBy": "Tim Sarana & Pemulihan PU",
    "uploadedHoursAgo": 11.4
   },
   "auditTrail": [
    {
     "id": "AUD-005-1",
     "actor": "Agus Setiawan",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Akses ambulans dan warga terhambat total.",
     "hoursAgo": 16.0
    },
    {
     "id": "AUD-005-2",
     "actor": "Operator Kel. Mekar Sari",
     "role": "Operator Kelurahan (L1)",
     "action": "Diverifikasi & diteruskan ke BPBD",
     "status": "PERSETUJUAN_L2",
     "note": "Tidak ada kabel listrik putus, butuh pemotongan segera.",
     "hoursAgo": 14.5
    },
    {
     "id": "AUD-005-3",
     "actor": "Hendra Wijaya (BPBD Kota)",
     "role": "Verifikator BPBD / Dinas (L2)",
     "action": "Disetujui & ditugaskan",
     "status": "DITUGASKAN",
     "note": "Diteruskan ke Tim Sarana & Pemulihan PU.",
     "hoursAgo": 13.2
    },
    {
     "id": "AUD-005-4",
     "actor": "Tim Sarana & Pemulihan PU",
     "role": "Petugas Lapangan",
     "action": "Bukti pelaksanaan diunggah",
     "status": "MENUNGGU_KONFIRMASI",
     "note": "Jalan sudah dapat dilalui dua arah.",
     "hoursAgo": 11.4
    },
    {
     "id": "AUD-005-5",
     "actor": "Agus Setiawan",
     "role": "Warga / Pemohon",
     "action": "Dikonfirmasi selesai oleh warga",
     "status": "SELESAI",
     "note": "Terima kasih, jalan sudah bersih dan aman dilewati pagi ini.",
     "hoursAgo": 10.5
    }
   ],
   "createdHoursAgo": 16.0,
   "updatedHoursAgo": 10.5
  },
  {
   "id": "RGV-2026-006",
   "title": "Surat keterangan terdampak kabut asap untuk dispensasi sekolah & kerja",
   "category": "SURAT",
   "disasterType": "Kabut Asap",
   "district": "Kel. Rawamangun",
   "address": "Jl. Pemuda No. 42 RT 02 / RW 07",
   "reporterName": "Dimas Saputra",
   "reporterPhone": "081900112233",
   "affectedCount": 4,
   "vulnerableGroups": [
    "balita"
   ],
   "severity": "sedang",
   "description": "Mengajukan surat keterangan wilayah terdampak kabut asap untuk keperluan izin daring anak sekolah dan penyesuaian jam kerja orang tua.",
   "resourceRequest": null,
   "urgency": {
    "score": 26,
    "level": "SEDANG",
    "label": "Sedang",
    "slaHours": 24,
    "badgeClass": "badge-info",
    "barColor": "#0284c7",
    "reasons": [
     "Jenis layanan Surat & Dispensasi Darurat (+16)",
     "4 jiwa terdampak (+3)",
     "1 kelompok rentan (+7)"
    ]
   },
   "status": "PERLU_REVISI",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "id": "AUD-006-1",
     "actor": "Dimas Saputra",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Membutuhkan surat keterangan terdampak asap.",
     "hoursAgo": 18.0
    },
    {
     "id": "AUD-006-2",
     "actor": "Operator Kel. Rawamangun",
     "role": "Operator Kelurahan (L1)",
     "action": "Diminta revisi data",
     "status": "PERLU_REVISI",
     "note": "Mohon lengkapi nama instansi/sekolah tujuan surat dan nomor RT/RW yang sesuai KTP.",
     "hoursAgo": 12.0
    }
   ],
   "createdHoursAgo": 18.0,
   "updatedHoursAgo": 12.0
  },
  {
   "id": "RGV-2026-007",
   "title": "Penambahan 2 tenda pengungsian keluarga di lapangan Kecamatan",
   "category": "EVAKUASI",
   "disasterType": "Tanah Longsor",
   "district": "Kel. Sukamaju",
   "address": "Lapangan Utama Kecamatan, area zona aman utara",
   "reporterName": "Taufik Hidayat",
   "reporterPhone": "087755443322",
   "affectedCount": 22,
   "vulnerableGroups": [
    "lansia",
    "disabilitas"
   ],
   "severity": "tinggi",
   "description": "Tenda lama sudah penuh oleh warga dari lereng bukit yang rawan longsor susulan. Dibutuhkan dua unit tenda tambahan sebelum malam tiba.",
   "resourceRequest": {
    "resourceId": "RES-TENT",
    "resourceName": "Tenda Pengungsian Keluarga",
    "quantity": 2,
    "unit": "unit"
   },
   "urgency": {
    "score": 89,
    "level": "KRITIS",
    "label": "Kritis",
    "slaHours": 4,
    "badgeClass": "badge-danger",
    "barColor": "#b91c1c",
    "reasons": [
     "Jenis layanan Evakuasi & Ruang Aman (+45)",
     "Tingkat keparahan tinggi (+16)",
     "22 jiwa terdampak (+14)",
     "2 kelompok rentan (+14)"
    ]
   },
   "status": "PERSETUJUAN_L2",
   "assignedTeam": null,
   "evidence": null,
   "auditTrail": [
    {
     "id": "AUD-007-1",
     "actor": "Taufik Hidayat",
     "role": "Warga / Pemohon",
     "action": "Permohonan diajukan",
     "status": "DIAJUKAN",
     "note": "Kapasitas posko pengungsian tidak lagi mencukupi.",
     "hoursAgo": 4.8
    },
    {
     "id": "AUD-007-2",
     "actor": "Siti Rahma (Kel. Sukamaju)",
     "role": "Operator Kelurahan (L1)",
     "action": "Diverifikasi & diteruskan ke BPBD",
     "status": "PERSETUJUAN_L2",
     "note": "Mendesak sebelum hujan malam turun. Mohon persetujuan pelepasan tenda.",
     "hoursAgo": 2.9
    }
   ],
   "createdHoursAgo": 4.8,
   "updatedHoursAgo": 2.9
  }
 ]
}
JSON;
}
