(() => {
  'use strict';

  const STORAGE_KEY = 'ulin_static_db_v1';
  const DEMO_PASS = 'ulin2026';

  const ROLE_INFO = {
    warga: { label: 'Warga', actorName: 'Dina Pratiwi' },
    petugas: { label: 'Petugas', actorName: 'Arif Wibowo' },
    verifikator: { label: 'Verifikator', actorName: 'Rina Mahendra' },
    admin_instansi: { label: 'Admin Instansi', actorName: 'Bapak Satria' },
    koordinator: { label: 'Koordinator', actorName: 'Ibu Ratna' },
    admin_ulin: { label: 'Admin ULIN', actorName: 'Ibu Ratna' },
  };

  const STATUS_LABELS = {
    DIAJUKAN: 'Diajukan',
    PERLU_REVISI: 'Perlu Revisi',
    PERSETUJUAN_INSTANSI: 'Persetujuan Admin Instansi',
    KEPUTUSAN_KOORDINATOR: 'Menunggu Keputusan Koordinator',
    DITUGASKAN: 'Ditugaskan ke Petugas',
    VERIFIKASI_BUKTI: 'Verifikasi Bukti',
    SELESAI: 'Selesai Terverifikasi',
    DITOLAK: 'Ditolak',
  };

  const CAT_SCORES = {
    EVAKUASI: { label: 'Evakuasi & Ruang Aman', base: 45 },
    LOGISTIK: { label: 'Logistik & Kesehatan Darurat', base: 34 },
    PEMULIHAN: { label: 'Pemulihan Akses & Fasilitas', base: 28 },
    SURAT: { label: 'Surat & Dispensasi Darurat', base: 16 },
  };
  const SEV_BONUS = { sedang: 0, tinggi: 16, darurat: 30 };

  function hoursAgoIso(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  function hoursFromNowIso(h) { return new Date(Date.now() + h * 3600000).toISOString(); }

  function calcUrgency(catId, count, vulns, sevId) {
    const cat = CAT_SCORES[catId] || CAT_SCORES.LOGISTIK;
    const sev = Object.prototype.hasOwnProperty.call(SEV_BONUS, sevId) ? sevId : 'sedang';
    const bonus = SEV_BONUS[sev];
    const n = Math.max(1, Number(count) || 1);
    const groups = Array.isArray(vulns) ? vulns : [];
    let score = cat.base + bonus;
    const reasons = [`Jenis layanan ${cat.label} (+${cat.base})`];
    if (bonus > 0) reasons.push(`Tingkat keparahan ${sev} (+${bonus})`);
    const pb = n >= 50 ? 20 : n >= 15 ? 14 : n >= 5 ? 8 : 3;
    score += pb;
    reasons.push(`${n} jiwa terdampak (+${pb})`);
    if (groups.length) {
      const vb = Math.min(20, groups.length * 7);
      score += vb;
      reasons.push(`${groups.length} kelompok rentan (+${vb})`);
    }
    score = Math.min(100, score);
    if (score >= 75) return { score, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#9f2d20', badge: 'badge-danger', reasons };
    if (score >= 52) return { score, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#8a5314', badge: 'badge-warning', reasons };
    return { score, level: 'SEDANG', label: 'Sedang', slaHours: 24, barColor: '#2d4f63', badge: 'badge-info', reasons };
  }

  function getSlaInfo(createdIso, slaHours, status) {
    if (status === 'SELESAI') return { label: 'Selesai', overdue: false, urgent: false, remainingHours: 0 };
    if (status === 'DITOLAK') return { label: 'Ditutup', overdue: false, urgent: false, remainingHours: 0 };
    const due = new Date(createdIso).getTime() + (slaHours || 24) * 3600000;
    const diffHours = (due - Date.now()) / 3600000;
    if (diffHours < 0) {
      const late = Math.abs(diffHours);
      return { label: late >= 1 ? `Lewat SLA ${Math.round(late)} jam` : `Lewat SLA ${Math.max(1, Math.round(late * 60))} mnt`, overdue: true, urgent: true, remainingHours: diffHours };
    }
    if (diffHours <= 2) return { label: `Sisa ${Math.max(1, Math.round(diffHours * 60))} mnt`, overdue: false, urgent: true, remainingHours: diffHours };
    return { label: `Sisa ${Math.round(diffHours)} jam`, overdue: false, urgent: false, remainingHours: diffHours };
  }

  function maskName(n) {
    const p = String(n || '').trim().split(/\s+/).filter(Boolean);
    return p.length ? p.map((s) => (s.length <= 2 ? `${s[0]}*` : `${s[0]}${'*'.repeat(Math.min(4, s.length - 1))}`)).join(' ') : 'Warga';
  }
  function maskPhone(ph) {
    const d = String(ph || '').replace(/\D/g, '');
    return d.length < 6 ? '08**-****-****' : `${d.slice(0, 4)}-****-${d.slice(-3)}`;
  }

  function buildSeedDb() {
    return {
      resources: [
        { id: 'RES-MASK', name: 'Masker N95 / Kesehatan', unit: 'boks (50 pcs)', stock: 140, capacity: 200, location: 'Gudang BPBD Kota Samarinda', updatedAt: hoursAgoIso(1.2) },
        { id: 'RES-HEPA', name: 'Unit Filter Udara HEPA', unit: 'unit', stock: 6, capacity: 24, location: 'Posko Dinkes Samarinda', updatedAt: hoursAgoIso(1.5) },
        { id: 'RES-WATER', name: 'Air Bersih Siap Konsumsi', unit: 'jerigen (20L)', stock: 64, capacity: 150, location: 'Depo PDAM Samarinda', updatedAt: hoursAgoIso(2.1) },
        { id: 'RES-FOOD', name: 'Paket Pangan Darurat', unit: 'paket', stock: 32, capacity: 160, location: 'Gudang Logistik Samarinda Ulu', updatedAt: hoursAgoIso(3.0) },
        { id: 'RES-TENT', name: 'Tenda Pengungsian Keluarga', unit: 'unit', stock: 9, capacity: 30, location: 'Posko Sungai Pinang', updatedAt: hoursAgoIso(4.0) },
      ],
      requests: [
        {
          id: 'ULIN-0151', title: 'Ruang aman berfilter udara', category: 'EVAKUASI', disasterType: 'Kabut Asap',
          district: 'Gedung Rektorat', unitName: 'Unit Sarana dan Prasarana', leadAgency: 'BPBD Kota Samarinda',
          supportingAgencies: ['Dinkes Samarinda', 'Dishub Samarinda'],
          address: 'Gedung Rektorat Lt. 2 (Ruang B-201 dan B-203), Kota Samarinda',
          reporterName: 'Dina Pratiwi', reporterPhone: '081255001151', affectedCount: 120,
          vulnerableGroups: ['lansia', 'balita'], severity: 'darurat',
          description: 'Penambahan 2 ruang aman berfilter HEPA dan 200 masker N95 diperlukan untuk 120 mahasiswa dan staf yang terdampak kabut asap berat.',
          resourceRequest: { resourceId: 'RES-MASK', resourceName: 'Masker N95 / Kesehatan', quantity: 4, unit: 'boks (50 pcs)' },
          urgency: { score: 95, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#9f2d20', badge: 'badge-danger', reasons: ['Jenis layanan Evakuasi & Ruang Aman (+45)', 'Tingkat keparahan darurat (+30)', '120 jiwa terdampak (+20)'] },
          dueAt: hoursFromNowIso(3.0), status: 'KEPUTUSAN_KOORDINATOR', assignedTeam: null, evidence: null,
          createdAt: hoursAgoIso(4.0), updatedAt: hoursAgoIso(2.8),
          auditTrail: [
            { actorName: 'Dina Pratiwi', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Permohonan darurat diterima.', timestamp: hoursAgoIso(4.0) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Verifikasi', toStatus: 'PERSETUJUAN_INSTANSI', note: 'Lokasi dan kebutuhan terverifikasi.', timestamp: hoursAgoIso(3.4) },
            { actorName: 'Bapak Satria', actorRole: 'Admin Instansi', action: 'Persetujuan Admin Instansi', toStatus: 'KEPUTUSAN_KOORDINATOR', note: 'Ruang dan stok tersedia.', timestamp: hoursAgoIso(2.8) },
          ],
        },
        {
          id: 'ULIN-0152', title: 'Evakuasi lansia akibat genangan tinggi RT 04', category: 'EVAKUASI', disasterType: 'Banjir',
          district: 'Kel. Sungai Pinang', unitName: 'Posko Warga RT 04 Sungai Pinang', leadAgency: 'BPBD Kota Samarinda',
          supportingAgencies: ['Damkar Kota Samarinda', 'Dinkes Samarinda'],
          address: 'Jl. D.I. Panjaitan RT 04, Kel. Sungai Pinang, Kota Samarinda',
          reporterName: 'Hendra Saputra', reporterPhone: '081234567890', affectedCount: 14,
          vulnerableGroups: ['lansia', 'balita'], severity: 'darurat',
          description: 'Air masuk ke rumah warga dengan ketinggian sekitar 80 cm dan arus cukup deras. Tiga lansia membutuhkan perahu karet menuju balai warga.',
          resourceRequest: null,
          urgency: { score: 97, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#9f2d20', badge: 'badge-danger', reasons: ['Jenis layanan Evakuasi & Ruang Aman (+45)', 'Tingkat keparahan darurat (+30)', '14 jiwa terdampak (+8)', '2 kelompok rentan (+14)'] },
          dueAt: hoursFromNowIso(2.5), status: 'DIAJUKAN', assignedTeam: null, evidence: null,
          createdAt: hoursAgoIso(1.1), updatedAt: hoursAgoIso(1.1),
          auditTrail: [
            { actorName: 'Hendra Saputra', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Laporan genangan tinggi dengan kelompok rentan lansia dan balita.', timestamp: hoursAgoIso(1.1) },
          ],
        },
        {
          id: 'ULIN-0153', title: 'Distribusi 2 unit filter udara HEPA untuk klinik', category: 'LOGISTIK', disasterType: 'Kabut Asap',
          district: 'Kel. Samarinda Ulu', unitName: 'Klinik Layanan Kampus', leadAgency: 'Dinas Kesehatan Samarinda',
          supportingAgencies: ['BPBD Kota Samarinda'],
          address: 'Jl. Juanda No. 18, Kel. Samarinda Ulu, Kota Samarinda',
          reporterName: 'Nadia Kartika', reporterPhone: '085611223344', affectedCount: 65,
          vulnerableGroups: ['balita', 'lansia', 'hamil'], severity: 'tinggi',
          description: 'Kualitas udara menurun sejak sore hari. Ruang tunggu klinik memerlukan filter HEPA tambahan untuk pasien rentan.',
          resourceRequest: { resourceId: 'RES-HEPA', resourceName: 'Unit Filter Udara HEPA', quantity: 2, unit: 'unit' },
          urgency: { score: 90, level: 'KRITIS', label: 'Kritis', slaHours: 4, barColor: '#9f2d20', badge: 'badge-danger', reasons: ['Jenis layanan Logistik & Kesehatan Darurat (+34)', 'Tingkat keparahan tinggi (+16)', '65 jiwa terdampak (+20)', '3 kelompok rentan (+20)'] },
          dueAt: hoursFromNowIso(1.8), status: 'PERSETUJUAN_INSTANSI', assignedTeam: null, evidence: null,
          createdAt: hoursAgoIso(2.4), updatedAt: hoursAgoIso(1.6),
          auditTrail: [
            { actorName: 'Nadia Kartika', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Permintaan 2 unit filter udara HEPA.', timestamp: hoursAgoIso(2.4) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Verifikasi', toStatus: 'PERSETUJUAN_INSTANSI', note: 'Dokumen dan kapasitas klinik tervalidasi.', timestamp: hoursAgoIso(1.6) },
          ],
        },
        {
          id: 'ULIN-0154', title: 'Distribusi 12 jerigen air bersih pascabanjir', category: 'LOGISTIK', disasterType: 'Banjir',
          district: 'Kel. Sungai Kunjang', unitName: 'Posko RW 03 Sungai Kunjang', leadAgency: 'PDAM Tirta Kencana Samarinda',
          supportingAgencies: ['BPBD Kota Samarinda'],
          address: 'Halaman Balai RW 03, Jl. Slamet Riyadi, Kel. Sungai Kunjang',
          reporterName: 'Rizal Pratama', reporterPhone: '081398765432', affectedCount: 38,
          vulnerableGroups: ['balita'], severity: 'tinggi',
          description: 'Air sumur warga keruh pascabanjir sehingga belum layak untuk kebutuhan memasak dan sanitasi balita.',
          resourceRequest: { resourceId: 'RES-WATER', resourceName: 'Air Bersih Siap Konsumsi', quantity: 12, unit: 'jerigen (20L)' },
          urgency: { score: 71, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#8a5314', badge: 'badge-warning', reasons: ['Jenis layanan Logistik & Kesehatan Darurat (+34)', 'Tingkat keparahan tinggi (+16)', '38 jiwa terdampak (+14)', '1 kelompok rentan (+7)'] },
          dueAt: hoursFromNowIso(5.0), status: 'DITUGASKAN', assignedTeam: 'Arif Wibowo · Tim PDAM 01', evidence: null,
          createdAt: hoursAgoIso(7.0), updatedAt: hoursAgoIso(2.2),
          auditTrail: [
            { actorName: 'Rizal Pratama', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Kebutuhan air bersih untuk 11 kepala keluarga.', timestamp: hoursAgoIso(7.0) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Verifikasi', toStatus: 'PERSETUJUAN_INSTANSI', note: 'Telah dikonfirmasi Ketua RW 03.', timestamp: hoursAgoIso(5.2) },
            { actorName: 'Bapak Satria', actorRole: 'Admin Instansi', action: 'Persetujuan Admin Instansi', toStatus: 'KEPUTUSAN_KOORDINATOR', note: '12 jerigen tersedia di Depo PDAM.', timestamp: hoursAgoIso(4.1) },
            { actorName: 'Ibu Ratna', actorRole: 'Koordinator', action: 'Disetujui Koordinator', toStatus: 'DITUGASKAN', note: 'Ditugaskan kepada Arif Wibowo dan Tim PDAM 01.', timestamp: hoursAgoIso(2.2) },
          ],
        },
        {
          id: 'ULIN-0150', title: 'Penyaluran masker dan air bersih Posko Dahlia', category: 'LOGISTIK', disasterType: 'Kabut Asap',
          district: 'Kel. Loa Janan Ilir', unitName: 'Posko Warga Jl. Dahlia', leadAgency: 'BPBD Kota Samarinda',
          supportingAgencies: ['Dinkes Samarinda'],
          address: 'Posko Bantuan Jl. Dahlia No. 7, Kel. Loa Janan Ilir',
          reporterName: 'Wulan Sari', reporterPhone: '082144556677', affectedCount: 28,
          vulnerableGroups: ['lansia'], severity: 'tinggi',
          description: 'Warga di sekitar posko membutuhkan pasokan air bersih siap pakai dan masker kesehatan selama kabut asap.',
          resourceRequest: { resourceId: 'RES-WATER', resourceName: 'Air Bersih Siap Konsumsi', quantity: 8, unit: 'jerigen (20L)' },
          urgency: { score: 71, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#8a5314', badge: 'badge-warning', reasons: ['Jenis layanan Logistik & Kesehatan Darurat (+34)', 'Tingkat keparahan tinggi (+16)', '28 jiwa terdampak (+14)', '1 kelompok rentan (+7)'] },
          dueAt: hoursFromNowIso(2.5), status: 'VERIFIKASI_BUKTI', assignedTeam: 'Arif Wibowo · Unit Logistik 01',
          evidence: { imageUrl: 'images/evidence-aid.jpg', caption: 'Serah terima 8 jerigen air bersih dan masker kesehatan kepada perwakilan warga di Posko Jl. Dahlia.', uploadedBy: 'Arif Wibowo', uploadedAt: hoursAgoIso(0.7) },
          createdAt: hoursAgoIso(9.5), updatedAt: hoursAgoIso(0.7),
          auditTrail: [
            { actorName: 'Wulan Sari', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Permintaan air bersih dan masker untuk 28 warga.', timestamp: hoursAgoIso(9.5) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Verifikasi', toStatus: 'PERSETUJUAN_INSTANSI', note: 'Lokasi posko aktif dan terverifikasi.', timestamp: hoursAgoIso(6.4) },
            { actorName: 'Bapak Satria', actorRole: 'Admin Instansi', action: 'Persetujuan Admin Instansi', toStatus: 'KEPUTUSAN_KOORDINATOR', note: 'Stok tersedia untuk pengiriman.', timestamp: hoursAgoIso(4.9) },
            { actorName: 'Ibu Ratna', actorRole: 'Koordinator', action: 'Disetujui Koordinator', toStatus: 'DITUGASKAN', note: 'Pengiriman dilakukan segera.', timestamp: hoursAgoIso(3.5) },
            { actorName: 'Arif Wibowo', actorRole: 'Petugas', action: 'Bukti pelaksanaan diunggah', toStatus: 'VERIFIKASI_BUKTI', note: 'Foto serah terima telah diunggah, menunggu verifikasi bukti.', timestamp: hoursAgoIso(0.7) },
          ],
        },
        {
          id: 'ULIN-0149', title: 'Pembersihan pohon tumbang menutup akses Puskesmas', category: 'PEMULIHAN', disasterType: 'Angin Kencang / Pohon Tumbang',
          district: 'Kel. Palaran', unitName: 'Puskesmas Pembantu Palaran', leadAgency: 'Dinas PUPR Samarinda',
          supportingAgencies: ['Dishub Samarinda', 'Damkar Kota Samarinda'],
          address: 'Jl. Flamboyan Blok C, akses menuju Puskesmas Palaran',
          reporterName: 'Agus Setiawan', reporterPhone: '085277889900', affectedCount: 40,
          vulnerableGroups: ['disabilitas'], severity: 'tinggi',
          description: 'Dahan besar pohon mangga tumbang setelah hujan deras dan menutup jalur kendaraan menuju Puskesmas pembantu.',
          resourceRequest: null,
          urgency: { score: 65, level: 'TINGGI', label: 'Tinggi', slaHours: 12, barColor: '#8a5314', badge: 'badge-warning', reasons: ['Jenis layanan Pemulihan Akses & Fasilitas (+28)', 'Tingkat keparahan tinggi (+16)', '40 jiwa terdampak (+14)', '1 kelompok rentan (+7)'] },
          dueAt: hoursAgoIso(2.0), status: 'SELESAI', assignedTeam: 'Tim Sarana PUPR Samarinda',
          evidence: { imageUrl: 'images/evidence-road.jpg', caption: 'Tim PUPR memotong dahan tumbang dan membersihkan puing; jalur kendaraan kembali terbuka normal.', uploadedBy: 'Arif Wibowo', uploadedAt: hoursAgoIso(11.4) },
          createdAt: hoursAgoIso(16.0), updatedAt: hoursAgoIso(10.5),
          auditTrail: [
            { actorName: 'Agus Setiawan', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Akses ambulans dan warga terhambat total.', timestamp: hoursAgoIso(16.0) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Verifikasi', toStatus: 'PERSETUJUAN_INSTANSI', note: 'Tidak ada kabel listrik putus.', timestamp: hoursAgoIso(14.5) },
            { actorName: 'Bapak Satria', actorRole: 'Admin Instansi', action: 'Persetujuan Admin Instansi', toStatus: 'KEPUTUSAN_KOORDINATOR', note: 'Peralatan potong siap dikerahkan.', timestamp: hoursAgoIso(13.8) },
            { actorName: 'Ibu Ratna', actorRole: 'Koordinator', action: 'Disetujui Koordinator', toStatus: 'DITUGASKAN', note: 'Diteruskan ke Tim Sarana PUPR Samarinda.', timestamp: hoursAgoIso(13.2) },
            { actorName: 'Arif Wibowo', actorRole: 'Petugas', action: 'Bukti pelaksanaan diunggah', toStatus: 'VERIFIKASI_BUKTI', note: 'Jalan sudah dapat dilalui dua arah.', timestamp: hoursAgoIso(11.4) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Bukti diverifikasi dan laporan ditutup', toStatus: 'SELESAI', note: 'Foto bukti sesuai kondisi lapangan, tiket resmi ditutup.', timestamp: hoursAgoIso(10.5) },
          ],
        },
        {
          id: 'ULIN-0148', title: 'Surat keterangan terdampak kabut asap untuk dispensasi', category: 'SURAT', disasterType: 'Kabut Asap',
          district: 'Kel. Samarinda Ulu', unitName: 'Warga RT 02 Samarinda Ulu', leadAgency: 'BPBD Kota Samarinda',
          supportingAgencies: ['Dinkes Samarinda'],
          address: 'Jl. M. Yamin No. 42 RT 02, Kel. Samarinda Ulu',
          reporterName: 'Dimas Saputra', reporterPhone: '081900112233', affectedCount: 4,
          vulnerableGroups: ['balita'], severity: 'sedang',
          description: 'Mengajukan surat keterangan wilayah terdampak kabut asap untuk keperluan izin daring anak sekolah dan penyesuaian jam kerja.',
          resourceRequest: null,
          urgency: { score: 26, level: 'SEDANG', label: 'Sedang', slaHours: 24, barColor: '#2d4f63', badge: 'badge-info', reasons: ['Jenis layanan Surat & Dispensasi Darurat (+16)', '4 jiwa terdampak (+3)', '1 kelompok rentan (+7)'] },
          dueAt: hoursFromNowIso(6.0), status: 'PERLU_REVISI', assignedTeam: null, evidence: null,
          createdAt: hoursAgoIso(18.0), updatedAt: hoursAgoIso(12.0),
          auditTrail: [
            { actorName: 'Dimas Saputra', actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: 'Membutuhkan surat keterangan terdampak asap.', timestamp: hoursAgoIso(18.0) },
            { actorName: 'Rina Mahendra', actorRole: 'Verifikator', action: 'Diminta revisi data', toStatus: 'PERLU_REVISI', note: 'Lengkapi nama instansi/sekolah tujuan surat dan nomor RT/RW sesuai KTP.', timestamp: hoursAgoIso(12.0) },
          ],
        },
      ],
      users: [
        { id: 1, name: 'Dina Pratiwi', username: 'dina', email: 'dina@ulin.samarinda.go.id', role: 'warga', provider: null, password: DEMO_PASS },
        { id: 2, name: 'Arif Wibowo', username: 'arif', email: 'arif@ulin.samarinda.go.id', role: 'petugas', provider: null, password: DEMO_PASS },
        { id: 3, name: 'Rina Mahendra', username: 'rina', email: 'rina@ulin.samarinda.go.id', role: 'verifikator', provider: null, password: DEMO_PASS },
        { id: 4, name: 'Bapak Satria', username: 'satria', email: 'satria@ulin.samarinda.go.id', role: 'admin_instansi', provider: null, password: DEMO_PASS },
        { id: 5, name: 'Ibu Ratna', username: 'ratna', email: 'ratna@ulin.samarinda.go.id', role: 'koordinator', provider: null, password: DEMO_PASS },
        { id: 6, name: 'Ibu Ratna (Admin ULIN)', username: 'admin', email: 'admin@ulin.samarinda.go.id', role: 'admin_ulin', provider: null, password: DEMO_PASS },
      ],
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.requests) && Array.isArray(parsed.resources) && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch { /* ignore */ }
    const seed = buildSeedDb();
    saveDb(seed);
    return seed;
  }

  function saveDb(db) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch { /* ignore */ }
  }

  function presentRequest(r, mask) {
    return {
      ...r,
      reporterName: mask ? maskName(r.reporterName) : r.reporterName,
      reporterPhone: mask ? maskPhone(r.reporterPhone) : r.reporterPhone,
      sla: getSlaInfo(r.createdAt, r.urgency?.slaHours || 24, r.status),
      privacyMasked: Boolean(mask),
    };
  }

  function presentUser(u) {
    return { id: u.id, name: u.name, username: u.username, email: u.email, role: u.role, provider: u.provider || null };
  }

  function handleChat(db, payload) {
    const raw = String(payload.message || '').trim();
    const role = String(payload.activeRole || 'warga');
    const q = raw.toLowerCase();

    if (!raw) {
      return {
        reply: 'Masukkan kode tiket (misalnya `ULIN-0151`), tanyakan kondisi darurat paling kritis, cek stok logistik posko Samarinda, atau jelaskan keluhan Anda.',
        actions: [
          { label: 'Ringkasan Kritis', prompt: 'Apa yang paling kritis sekarang?' },
          { label: 'Cek Stok Posko', prompt: 'Bagaimana kondisi stok logistik?' },
          { label: 'Cek ULIN-0151', prompt: 'Cek tiket ULIN-0151' },
        ],
        source: 'Mode Demo Lokal',
      };
    }

    const codeMatch = raw.toUpperCase().match(/(?:ULIN-\d{4}|RGV-\d{4}-\d{3})/);
    if (codeMatch) {
      const item = db.requests.find((r) => r.id === codeMatch[0]);
      if (!item) {
        return {
          reply: `Tiket **${codeMatch[0]}** tidak ditemukan di data ULIN saat ini. Pastikan kode tiket benar atau buka halaman **Pelacakan Permohonan**.`,
          actions: [{ label: 'Buka Pelacakan', navigate: 'track' }],
          source: 'Mode Demo Lokal',
        };
      }
      const sla = getSlaInfo(item.createdAt, item.urgency?.slaHours || 24, item.status);
      const last = item.auditTrail && item.auditTrail.length ? item.auditTrail[item.auditTrail.length - 1] : null;
      const support = item.supportingAgencies?.length ? item.supportingAgencies.join(', ') : 'Tidak ada';
      return {
        reply: `Status tiket **${item.id}**: *${item.title}*\n`
          + `• **Status:** ${STATUS_LABELS[item.status] || item.status}\n`
          + `• **Prioritas:** ${item.urgency?.label || 'Sedang'} (Skor ${item.urgency?.score || 0}/100 · ${sla.label})\n`
          + `• **Lokasi:** ${item.district}\n`
          + `• **PJ Utama:** ${item.leadAgency || 'BPBD Kota Samarinda'}\n`
          + `• **Pendukung:** ${support}\n`
          + (last ? `• **Update terakhir:** ${last.action} oleh ${last.actorRole}\n` : '')
          + (item.assignedTeam ? `• **Tim lapangan:** ${item.assignedTeam}` : ''),
        actions: [
          { label: `Buka Detail ${item.id}`, openTicketId: item.id },
          { label: 'Lihat Persetujuan', navigate: 'queue' },
        ],
        source: 'Mode Demo Lokal',
      };
    }

    if (/(stok|logistik|masker|air bersih|pangan|selimut|tenda|gudang|posko|hepa)/.test(q) && !/(ajukan|butuh|minta|kirim)/.test(q)) {
      const lines = db.resources.map((r) => {
        const pct = Math.round((r.stock / Math.max(1, r.capacity)) * 100);
        return `• **${r.name}:** ${r.stock} ${r.unit} (${pct}%)${pct <= 30 ? ' (menipis)' : ''}`;
      });
      const low = db.resources.filter((r) => r.stock / Math.max(1, r.capacity) <= 0.3);
      return {
        reply: `Kondisi **Stok Logistik Posko Samarinda**:\n${lines.join('\n')}`
          + (low.length
            ? `\n\nPerhatian: **${low.map((x) => x.name).join(', ')}** berada di bawah 30% kapasitas dan perlu ditambah oleh Admin Instansi, Koordinator, atau Admin ULIN.`
            : '\n\nSeluruh stok saat ini berada pada level aman.'),
        actions: [{ label: 'Buka Tindak Lanjut & Stok', navigate: 'inventory' }],
        source: 'Mode Demo Lokal',
      };
    }

    if (/(kritis|ringkas|ringkasan|darurat|sla|terlambat|overdue|prioritas|aktif|rekap|kondisi)/.test(q)) {
      const active = db.requests.filter((r) => r.status !== 'SELESAI' && r.status !== 'DITOLAK').sort((a, b) => (b.urgency?.score || 0) - (a.urgency?.score || 0));
      const critical = active.filter((r) => r.urgency?.level === 'KRITIS');
      const overdue = active.filter((r) => getSlaInfo(r.createdAt, r.urgency?.slaHours || 24, r.status).overdue);
      const topLines = active.slice(0, 3).map((r) => `• **${r.id}** (${r.urgency?.label || 'Sedang'}, ${getSlaInfo(r.createdAt, r.urgency?.slaHours || 24, r.status).label}): ${r.title}`);
      return {
        reply: `Ringkasan kondisi **ULIN Samarinda** (peran aktif: **${role}**):\n`
          + `• **Tiket aktif:** ${active.length} dari ${db.requests.length} total\n`
          + `• **Prioritas kritis aktif:** ${critical.length}\n`
          + `• **Melewati batas SLA:** ${overdue.length}\n`
          + `• **Menunggu verifikasi bukti:** ${active.filter((r) => r.status === 'VERIFIKASI_BUKTI').length}\n\n`
          + `**Prioritas teratas:**\n${topLines.length ? topLines.join('\n') : '• Belum ada tiket aktif.'}`,
        actions: [{ label: 'Lihat Persetujuan', navigate: 'queue' }],
        source: 'Mode Demo Lokal',
      };
    }

    if (/(alur|cara|proses|persetujuan|approval|privasi|aman|peran|role|bukti|konfirmasi|verifikasi)/.test(q)) {
      return {
        reply: 'Alur penanganan permohonan di **ULIN Kota Samarinda**:\n'
          + '1. **Warga** mengajukan permohonan dengan 1 instansi penanggung jawab utama dan instansi pendukung.\n'
          + '2. **Verifikator** memeriksa kelengkapan pengajuan dan koordinasi instansi.\n'
          + '3. **Admin Instansi** menyetujui kesiapan sumber daya tingkat 1.\n'
          + '4. **Koordinator** menetapkan keputusan akhir (Setujui, Minta revisi, atau Tolak).\n'
          + '5. **Petugas** melaksanakan tindak lanjut dan mengunggah bukti (PDF/JPG/PNG).\n'
          + '6. **Verifikator** memverifikasi bukti sebelum laporan ditutup (gerbang verifikasi).\n\n'
          + 'Identitas pelapor otomatis disamarkan pada tampilan warga/publik.',
        actions: [
          { label: 'Ajukan Permohonan', navigate: 'submit' },
          { label: 'Lihat Persetujuan', navigate: 'queue' },
        ],
        source: 'Panduan Layanan',
      };
    }

    return {
      reply: 'Saya dapat membantu beberapa hal dari data ULIN Samarinda:\n'
        + '• Ketik kode tiket seperti **`ULIN-0151`** untuk memeriksa status.\n'
        + '• Tanya **"Apa yang paling kritis sekarang?"** untuk ringkasan SLA.\n'
        + '• Tanya **"Bagaimana stok masker?"** untuk memantau logistik posko.\n'
        + '• Jelaskan kondisi darurat Anda untuk panduan kategori dan triase awal.',
      actions: [
        { label: 'Ringkasan Kritis', prompt: 'Apa yang paling kritis sekarang?' },
        { label: 'Cek Stok Posko', prompt: 'Bagaimana kondisi stok logistik?' },
        { label: 'Cek ULIN-0151', prompt: 'Cek tiket ULIN-0151' },
      ],
      source: 'Mode Demo Lokal',
    };
  }

  function handleTransition(db, code, p) {
    const item = db.requests.find((r) => r.id === code);
    if (!item) throw new Error('Tiket tidak ditemukan.');
    const roleId = p.roleId;
    if (!ROLE_INFO[roleId]) throw new Error('Peran pengguna tidak dikenali.');
    const actor = String(p.actorName || ROLE_INFO[roleId].actorName).trim();
    const note = String(p.note || '').trim();
    const action = p.action;
    const from = item.status;
    let next = null;
    let label = '';

    if (action === 'VERIFY_COMPLETENESS') {
      if (roleId !== 'verifikator' || from !== 'DIAJUKAN') throw new Error('Hanya Verifikator yang dapat memverifikasi kelengkapan tiket berstatus Diajukan.');
      next = 'PERSETUJUAN_INSTANSI';
      label = 'Verifikasi kelengkapan oleh Verifikator';
    } else if (action === 'APPROVE_INSTANSI') {
      if (roleId !== 'admin_instansi' || from !== 'PERSETUJUAN_INSTANSI') throw new Error('Hanya Admin Instansi yang dapat menyetujui kesiapan sumber daya tingkat 1.');
      next = 'KEPUTUSAN_KOORDINATOR';
      label = 'Persetujuan Admin Instansi (Tk. 1)';
    } else if (action === 'APPROVE_KOORDINATOR') {
      if (!['koordinator', 'admin_ulin'].includes(roleId) || from !== 'KEPUTUSAN_KOORDINATOR') throw new Error('Hanya Koordinator atau Admin ULIN yang dapat menetapkan keputusan akhir.');
      if (item.resourceRequest && item.resourceRequest.quantity > 0) {
        const res = db.resources.find((r) => r.id === item.resourceRequest.resourceId);
        if (res) {
          if (res.stock < item.resourceRequest.quantity) {
            throw new Error(`Stok ${res.name} tidak mencukupi (tersedia ${res.stock} ${res.unit}, dibutuhkan ${item.resourceRequest.quantity}).`);
          }
          res.stock -= item.resourceRequest.quantity;
          res.updatedAt = new Date().toISOString();
        }
      }
      const team = String(p.assignedTeam || '').trim();
      item.assignedTeam = team || `Tim Lapangan ${item.leadAgency || 'BPBD Kota Samarinda'}`;
      next = 'DITUGASKAN';
      label = `Disetujui Koordinator dan ditugaskan ke ${item.assignedTeam}`;
    } else if (action === 'REQUEST_REVISION') {
      if (!['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'].includes(roleId) || !['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'].includes(from)) {
        throw new Error('Status atau peran tidak diizinkan meminta revisi.');
      }
      if (note.length < 8) throw new Error('Tuliskan catatan revisi minimal 8 karakter.');
      next = 'PERLU_REVISI';
      label = 'Diminta revisi data';
    } else if (action === 'REJECT') {
      if (!['verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'].includes(roleId) || !['DIAJUKAN', 'PERSETUJUAN_INSTANSI', 'KEPUTUSAN_KOORDINATOR'].includes(from)) {
        throw new Error('Status atau peran tidak diizinkan menolak permohonan.');
      }
      if (note.length < 8) throw new Error('Penolakan wajib disertai alasan minimal 8 karakter.');
      next = 'DITOLAK';
      label = 'Permohonan ditolak';
    } else if (action === 'RESUBMIT') {
      if (roleId !== 'warga' || from !== 'PERLU_REVISI') throw new Error('Hanya Warga yang dapat mengirim ulang permohonan Perlu Revisi.');
      if (note.length < 6) throw new Error('Sertakan catatan perbaikan data sebelum mengirim ulang.');
      next = 'DIAJUKAN';
      label = 'Data diperbaiki dan dikirim ulang';
    } else if (action === 'SUBMIT_EVIDENCE') {
      if (roleId !== 'petugas' || from !== 'DITUGASKAN') throw new Error('Hanya Petugas yang dapat mengunggah bukti pada tiket Ditugaskan.');
      const ev = p.evidence || {};
      if (!ev.imageUrl) throw new Error('Bukti pelaksanaan (PDF/JPG/PNG) wajib dilampirkan.');
      if (!ev.caption || String(ev.caption).trim().length < 8) throw new Error('Tambahkan keterangan hasil pelaksanaan minimal 8 karakter.');
      item.evidence = { imageUrl: ev.imageUrl, caption: String(ev.caption).trim(), uploadedBy: actor, uploadedAt: new Date().toISOString() };
      next = 'VERIFIKASI_BUKTI';
      label = 'Bukti pelaksanaan diunggah';
    } else if (action === 'VERIFY_EVIDENCE') {
      if (!['verifikator', 'admin_ulin'].includes(roleId) || from !== 'VERIFIKASI_BUKTI') throw new Error('Penutupan laporan wajib melalui verifikasi bukti oleh Verifikator.');
      next = 'SELESAI';
      label = 'Bukti diverifikasi dan laporan ditutup';
    } else if (action === 'REOPEN') {
      if (!['verifikator', 'warga', 'koordinator', 'admin_ulin'].includes(roleId) || from !== 'VERIFIKASI_BUKTI') throw new Error('Pengembalian tindak lanjut hanya tersedia saat tahap verifikasi bukti.');
      if (note.length < 8) throw new Error('Jelaskan alasan pengembalian tindak lanjut minimal 8 karakter.');
      next = 'DITUGASKAN';
      label = 'Tindak lanjut dikembalikan untuk perbaikan';
    } else {
      throw new Error(`Aksi '${action}' tidak didukung.`);
    }

    item.status = next;
    item.updatedAt = new Date().toISOString();
    item.auditTrail = item.auditTrail || [];
    item.auditTrail.push({
      actorName: actor,
      actorRole: ROLE_INFO[roleId].label,
      action: label,
      toStatus: next,
      note: note || (p.evidence?.caption || 'Diproses sesuai prosedur ULIN.'),
      timestamp: item.updatedAt,
    });
    saveDb(db);
    return { request: presentRequest(item, false), resources: db.resources };
  }

  function handle(rawUrl, opts = {}) {
    const db = loadDb();
    const u = new URL(rawUrl, window.location.origin);
    const path = u.pathname.replace(/\/+$/, '');
    const method = String(opts.method || 'GET').toUpperCase();
    let body = {};
    if (opts.body && typeof opts.body === 'string') {
      try { body = JSON.parse(opts.body); } catch { body = {}; }
    }

    if (path.endsWith('/api/health')) {
      return { ok: true, service: 'ULIN Demo Lokal', mode: 'local', timestamp: new Date().toISOString() };
    }
    if (path.endsWith('/api/reset') && method === 'POST') {
      const fresh = buildSeedDb();
      saveDb(fresh);
      return { ok: true, requests: fresh.requests.map((r) => presentRequest(r, false)), resources: fresh.resources };
    }
    if (path.endsWith('/api/chat') && method === 'POST') {
      return handleChat(db, body);
    }
    if (path.endsWith('/api/resources') && method === 'GET') {
      return db.resources;
    }
    const resMatch = path.match(/\/api\/resources\/([^/]+)$/);
    if (resMatch && method === 'PATCH') {
      if (!['admin_instansi', 'koordinator', 'admin_ulin'].includes(body.roleId)) {
        throw new Error('Hanya Admin Instansi, Koordinator, atau Admin ULIN yang dapat menambah stok logistik.');
      }
      const add = Math.floor(Number(body.addStock) || 0);
      if (add <= 0 || add > 1000) throw new Error('Jumlah penambahan stok harus antara 1 hingga 1000.');
      const res = db.resources.find((r) => r.id === decodeURIComponent(resMatch[1]));
      if (!res) throw new Error('Item logistik tidak ditemukan.');
      res.stock += add;
      res.capacity = Math.max(res.capacity, res.stock);
      res.updatedAt = new Date().toISOString();
      saveDb(db);
      return res;
    }
    if (path.endsWith('/api/requests') && method === 'GET') {
      const mask = u.searchParams.get('role') === 'warga' || u.searchParams.get('public') === 'true';
      const sorted = [...db.requests].sort((a, b) => {
        const aDone = ['SELESAI', 'DITOLAK'].includes(a.status);
        const bDone = ['SELESAI', 'DITOLAK'].includes(b.status);
        if (aDone !== bDone) return aDone ? 1 : -1;
        return (b.urgency?.score || 0) - (a.urgency?.score || 0);
      });
      return sorted.map((r) => presentRequest(r, mask));
    }
    if (path.endsWith('/api/requests') && method === 'POST') {
      const title = String(body.title || '').trim();
      const reporterName = String(body.reporterName || '').trim();
      const district = String(body.district || '').trim();
      const leadAgency = String(body.leadAgency || '').trim();
      const description = String(body.description || '').trim();
      if (title.length < 6) throw new Error('Judul permohonan minimal 6 karakter.');
      if (reporterName.length < 3) throw new Error('Nama pemohon wajib diisi.');
      if (!district) throw new Error('Lokasi di Samarinda wajib diisi.');
      if (leadAgency.length < 3) throw new Error('Pilih 1 instansi penanggung jawab utama.');
      if (description.length < 12) throw new Error('Rincian kebutuhan minimal 12 karakter.');

      const maxSeq = db.requests.reduce((mx, r) => {
        const m = String(r.id).match(/(\d+)$/);
        return m ? Math.max(mx, Number(m[1])) : mx;
      }, 150);
      const id = `ULIN-${String(maxSeq + 1).padStart(4, '0')}`;
      const urg = calcUrgency(body.category || 'LOGISTIK', body.affectedCount || 1, body.vulnerableGroups || [], body.severity || 'sedang');
      const supporting = typeof body.supportingAgencies === 'string'
        ? body.supportingAgencies.split(',').map((s) => s.trim()).filter(Boolean)
        : (Array.isArray(body.supportingAgencies) ? body.supportingAgencies : []);
      const resObj = body.resourceId && Number(body.resourceQty) > 0 ? db.resources.find((r) => r.id === body.resourceId) : null;
      const nowIso = new Date().toISOString();
      const created = {
        id, title, category: body.category || 'LOGISTIK', disasterType: body.disasterType || 'Kabut Asap',
        district, unitName: String(body.unitName || '').trim() || 'Warga Kota Samarinda',
        leadAgency, supportingAgencies: supporting,
        address: String(body.address || '').trim() || `${district}, Kota Samarinda`,
        reporterName, reporterPhone: String(body.reporterPhone || '-').trim() || '-',
        affectedCount: Math.max(1, Number(body.affectedCount) || 1),
        vulnerableGroups: Array.isArray(body.vulnerableGroups) ? body.vulnerableGroups : [],
        severity: body.severity || 'sedang', description,
        resourceRequest: resObj ? { resourceId: resObj.id, resourceName: resObj.name, quantity: Math.min(500, Number(body.resourceQty)), unit: resObj.unit } : null,
        urgency: urg, dueAt: body.dueAt ? new Date(body.dueAt).toISOString() : hoursFromNowIso(urg.slaHours),
        status: 'DIAJUKAN', assignedTeam: null, evidence: null, createdAt: nowIso, updatedAt: nowIso,
        auditTrail: [{ actorName: reporterName, actorRole: 'Warga', action: 'Diajukan', toStatus: 'DIAJUKAN', note: `PJ Utama: ${leadAgency}. Prioritas: ${urg.label} (skor ${urg.score}/100, SLA ${urg.slaHours} jam).`, timestamp: nowIso }],
      };
      db.requests.unshift(created);
      saveDb(db);
      return presentRequest(created, false);
    }
    const trMatch = path.match(/\/api\/requests\/([^/]+)\/transition$/);
    if (trMatch && method === 'POST') {
      return handleTransition(db, decodeURIComponent(trMatch[1]), body);
    }
    if (path.endsWith('/api/auth/login') && method === 'POST') {
      const idf = String(body.identifier || body.email || '').trim().toLowerCase();
      const pw = String(body.password || '');
      const user = db.users.find((x) => x.email.toLowerCase() === idf || x.username.toLowerCase() === idf);
      if (!user || (user.password && user.password !== pw && pw !== DEMO_PASS)) {
        throw new Error('Email/username atau kata sandi salah.');
      }
      return { ok: true, user: presentUser(user) };
    }
    if (path.endsWith('/api/auth/register') && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const username = String(body.username || '').trim().toLowerCase();
      if (db.users.some((x) => x.email === email)) throw new Error('Email sudah terdaftar.');
      if (db.users.some((x) => x.username === username)) throw new Error('Username sudah dipakai, silakan pilih lain.');
      const nextId = db.users.reduce((mx, x) => Math.max(mx, x.id), 0) + 1;
      const user = { id: nextId, name: String(body.name || '').trim(), username, email, role: body.role || 'warga', provider: null, password: body.password || DEMO_PASS };
      db.users.push(user);
      saveDb(db);
      return { ok: true, user: presentUser(user) };
    }
    if (path.endsWith('/api/auth/social') && method === 'POST') {
      const provider = body.provider === 'facebook' ? 'facebook' : 'google';
      const email = `${provider}.demo@ulin.samarinda.go.id`;
      let user = db.users.find((x) => x.email === email);
      if (!user) {
        const nextId = db.users.reduce((mx, x) => Math.max(mx, x.id), 0) + 1;
        user = { id: nextId, name: provider === 'google' ? 'Pengguna Google Demo' : 'Pengguna Facebook Demo', username: `${provider}_demo`, email, role: 'warga', provider, password: DEMO_PASS };
        db.users.push(user);
        saveDb(db);
      }
      return { ok: true, user: presentUser(user), provider, demoSocial: true };
    }
    if (path.endsWith('/api/auth/logout') && method === 'POST') {
      return { ok: true };
    }
    if (path.endsWith('/api/admin/overview')) {
      const roleId = u.searchParams.get('roleId') || '';
      if (!['admin_ulin', 'koordinator'].includes(roleId)) throw new Error('Akses Admin ULIN hanya untuk peran Admin ULIN atau Koordinator.');
      const active = db.requests.filter((r) => !['SELESAI', 'DITOLAK'].includes(r.status));
      return {
        usersTotal: db.users.length,
        ticketsTotal: db.requests.length,
        ticketsActive: active.length,
        ticketsOverdue: active.filter((r) => getSlaInfo(r.createdAt, r.urgency?.slaHours || 24, r.status).overdue).length,
        chatbotMode: 'Mode Demo Lokal',
        dbDriver: 'localStorage',
      };
    }
    if (path.endsWith('/api/admin/users') && method === 'GET') {
      const roleId = u.searchParams.get('roleId') || '';
      if (!['admin_ulin', 'koordinator'].includes(roleId)) throw new Error('Akses Admin ULIN hanya untuk peran Admin ULIN atau Koordinator.');
      return [...db.users].reverse().map(presentUser);
    }
    if (path.endsWith('/api/admin/users') && method === 'POST') {
      if (!['admin_ulin', 'koordinator'].includes(body.roleId)) throw new Error('Akses Admin ULIN hanya untuk peran Admin ULIN atau Koordinator.');
      const nextId = db.users.reduce((mx, x) => Math.max(mx, x.id), 0) + 1;
      const user = { id: nextId, name: String(body.name || '').trim(), username: String(body.username || '').trim().toLowerCase(), email: String(body.email || '').trim().toLowerCase(), role: body.role || 'warga', provider: null, password: body.password || DEMO_PASS };
      db.users.push(user);
      saveDb(db);
      return { ok: true, user: presentUser(user) };
    }
    const userMatch = path.match(/\/api\/admin\/users\/(\d+)$/);
    if (userMatch && method === 'PATCH') {
      if (!['admin_ulin', 'koordinator'].includes(body.roleId)) throw new Error('Akses ditolak.');
      const user = db.users.find((x) => x.id === Number(userMatch[1]));
      if (!user) throw new Error('Pengguna tidak ditemukan.');
      if (user.role === 'admin_ulin' && body.role !== 'admin_ulin' && db.users.filter((x) => x.role === 'admin_ulin').length <= 1) {
        throw new Error('Minimal harus ada 1 akun Admin ULIN aktif.');
      }
      user.role = body.role;
      saveDb(db);
      return { ok: true, user: presentUser(user) };
    }
    if (userMatch && method === 'DELETE') {
      const roleId = u.searchParams.get('roleId') || '';
      if (!['admin_ulin', 'koordinator'].includes(roleId)) throw new Error('Akses ditolak.');
      const user = db.users.find((x) => x.id === Number(userMatch[1]));
      if (!user) throw new Error('Pengguna tidak ditemukan.');
      if (user.role === 'admin_ulin' && db.users.filter((x) => x.role === 'admin_ulin').length <= 1) {
        throw new Error('Tidak dapat menghapus akun Admin ULIN terakhir.');
      }
      db.users = db.users.filter((x) => x.id !== user.id);
      saveDb(db);
      return { ok: true };
    }
    throw new Error('Endpoint demo lokal tidak tersedia.');
  }

  function csvCell(v) {
    const s = String(v ?? '-').replace(/"/g, '""');
    return `"${s}"`;
  }

  function downloadCsv(kind, role) {
    const db = loadDb();
    const mask = role === 'warga';
    const lines = [];
    let filename = 'ulin-permohonan.csv';
    if (kind === 'audit') {
      filename = 'ulin-audit-trail.csv';
      lines.push(['Waktu (WITA)', 'Referensi', 'Aktivitas', 'Petugas', 'Peran', 'Status Tujuan', 'Catatan'].map(csvCell).join(','));
      db.requests.forEach((r) => (r.auditTrail || []).forEach((log) => {
        lines.push([log.timestamp, r.id, log.action, mask ? maskName(log.actorName) : log.actorName, log.actorRole, log.toStatus, log.note].map(csvCell).join(','));
      }));
    } else {
      lines.push(['Kode Tiket', 'Judul', 'Kategori', 'Bencana', 'Lokasi', 'Unit Pemohon', 'Instansi Utama', 'Instansi Pendukung', 'Pelapor', 'Kontak', 'Prioritas', 'Skor', 'Status', 'Tim'].map(csvCell).join(','));
      db.requests.forEach((r) => {
        lines.push([r.id, r.title, r.category, r.disasterType, r.district, r.unitName, r.leadAgency, (r.supportingAgencies || []).join('; '), mask ? maskName(r.reporterName) : r.reporterName, mask ? maskPhone(r.reporterPhone) : r.reporterPhone, r.urgency?.level, r.urgency?.score, r.status, r.assignedTeam || '-'].map(csvCell).join(','));
      });
    }
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  window.UlinLocalApi = { handle, downloadCsv };
})();
