// Data CONTOH untuk demo. Seluruh isi fiktif/ilustratif — hapus sebelum produksi.
const bcrypt = require('bcryptjs');
const { query, one, many } = require('../src/db');

const DEMO_PW = 'Demo#2026kpmai';
const day = (n, h = 9) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); };
const ymd = (n) => day(n).slice(0, 10);

module.exports = async function demo() {
  if (await one(`SELECT 1 FROM users WHERE email = 'editor@contoh.test'`)) { console.log('[seed-demo] data contoh sudah ada, dilewati.'); return; }
  const hash = await bcrypt.hash(DEMO_PW, 10);
  await query(`INSERT INTO users (name, email, password_hash, role) VALUES ('Editor Contoh','editor@contoh.test',$1,'editor'), ('Pimpinan Contoh','pimpinan@contoh.test',$1,'pimpinan')`, [hash]);

  const U = {}; (await many('SELECT id, code FROM units')).forEach((u) => { U[u.code] = u.id; });
  const P = {}; (await many('SELECT id, name, level FROM prodi')).forEach((p) => { P[p.name + '|' + p.level] = p.id; });
  const pid = (n, l = 'S1') => P[n + '|' + l];

  // struktur
  for (const [n, k, pos, posEn, s] of [['Dr. Contoh Ketua, M.Pd.', 'pimpinan', 'Ketua KPMAI', 'Chair of KPMAI', 1], ['Contoh Sekretaris, M.Kom.', 'pimpinan', 'Sekretaris', 'Secretary', 2], ['Contoh Staf Administrasi', 'sekretariat', 'Staf Administrasi', 'Administrative Staff', 3]])
    await query(`INSERT INTO staff (name, kind, position_id, position_en, sort) VALUES ($1,$2,$3,$4,$5)`, [n, k, pos, posEn, s]);
  for (const c of ['FAI', 'FKIP', 'FEB', 'FH', 'FISIP', 'FT', 'FIKES'])
    await query(`INSERT INTO pics (role, name, unit_id, sk_number) VALUES ('GJM', $1, $2, $3)`, [`Ketua GJM ${c} (contoh)`, U[c], `SK/GJM/${c}/2026`]);
  for (const [n, l] of [['Teknik Informatika', 'S1'], ['Manajemen', 'S1'], ['Keperawatan', 'S1'], ['Ilmu Hukum', 'S1']])
    await query(`INSERT INTO pics (role, name, prodi_id, email) VALUES ('UPM', $1, $2, $3)`, [`UPM ${n} (contoh)`, pid(n, l), 'upm@contoh.test']);

  // akreditasi (CONTOH)
  const acc = [['Pendidikan Agama Islam', 'baik_sekali', 'BAN-PT', 400], ['Manajemen', 'unggul', 'LAMEMBA', 900], ['Akuntansi', 'baik_sekali', 'LAMEMBA', 700], ['Teknik Informatika', 'baik_sekali', 'LAMINFOKOM', 500],
    ['Ilmu Hukum', 'baik', 'BAN-PT', 300], ['Keperawatan', 'baik_sekali', 'LAMPTKes', 600], ['Ilmu Komunikasi', 'baik', 'BAN-PT', 250], ['Teknik Sipil', 'baik', 'LAM-TEKNIK', -20]];
  for (const [n, rank, body, left] of acc) await query(`INSERT INTO accreditations (scope, prodi_id, body, rank, sk_number, sk_date, valid_until, verified, notes) VALUES ('prodi',$1,$2,$3,$4,$5,$6,false,'DATA CONTOH')`, [pid(n), body, rank, `${100 + left % 97}/SK/${body}/2024`, ymd(left - 1800), ymd(left)]);
  await query(`INSERT INTO accreditations (scope, body, rank, sk_number, sk_date, valid_until, verified, notes) VALUES ('institusi','BAN-PT','baik_sekali','SK-INSTITUSI-CONTOH/2023',$1,$2,false,'DATA CONTOH')`, [ymd(-1200), ymd(900)]);
  await query(`INSERT INTO accreditations (scope, prodi_id, body, rank, valid_until, notes) VALUES ('internasional',$1,'AUN-QA (contoh)','tersertifikasi',$2,'DATA CONTOH — bukan sertifikasi sebenarnya')`, [pid('Teknik Informatika'), ymd(400)]);
  await query(`INSERT INTO new_programs (name, level, unit_id, stage, target_date, notes_id, notes_en, sort) VALUES
    ('Sains Data','S1',$1,'izin_pendirian',$2,'Contoh: dokumen izin pendirian dalam proses.','Sample: establishment permit in process.',1),
    ('Farmasi','S1',$3,'usulan',$4,'Contoh: naskah akademik disusun.','Sample: academic paper being drafted.',2)`, [U.FT, ymd(300), U.FIKES, ymd(600)]);

  // dokumen (CONTOH)
  const docs = [
    ['regulasi_internal', null, 'SK-REK/012/2024', 2024, 'Kebijakan Mutu UIKA', 'UIKA Quality Policy', null, 'berlaku'],
    ['regulasi_internal', null, 'SK-REK/008/2022', 2022, 'Peraturan Rektor tentang SPMI', 'Rector Regulation on IQAS', null, 'arsip'],
    ['regulasi_eksternal', null, 'Permendikbudristek 53/2023', 2023, 'Penjaminan Mutu Pendidikan Tinggi', 'Higher Education Quality Assurance', null, 'berlaku'],
    ['sop', null, 'SOP/AMI/001', 2025, 'SOP Pelaksanaan Audit Mutu Internal', 'SOP for Internal Quality Audit', 'PUSTIK', 'berlaku'],
    ['sop', null, 'SOP/LPPM/004', 2025, 'SOP Pengajuan Insentif Jurnal', 'SOP for Journal Incentive Submission', 'LPPM', 'berlaku'],
    ['template', null, 'FORM/KPMAI/01', 2025, 'Formulir RTL Auditee', 'Auditee Action Plan Form', null, 'berlaku'],
    ['panduan', null, 'PAN/KPMAI/02', 2025, 'Panduan Penyusunan LED', 'LED Preparation Guide', null, 'berlaku'],
    ['pedoman_ami', 'evaluasi', 'PED/AMI/2025', 2025, 'Pedoman Audit Mutu Internal', 'Internal Quality Audit Guidelines', null, 'berlaku'],
    ['instrumen_ami', 'evaluasi', 'INS/AMI/2025', 2025, 'Instrumen AMI Program Studi', 'AMI Instrument for Programmes', null, 'berlaku'],
    ['daftar_tilik', 'evaluasi', 'DT/AMI/2025', 2025, 'Daftar Tilik Audit Unit Pendukung', 'Audit Checklist for Support Units', null, 'berlaku'],
    ['dokumen_spmi', 'penetapan', 'SPMI/STD/2024', 2024, 'Standar Pendidikan UIKA', 'UIKA Education Standards', null, 'berlaku'],
    ['dokumen_spmi', 'pelaksanaan', 'SPMI/MM/2024', 2024, 'Manual Pelaksanaan Standar', 'Standards Implementation Manual', null, 'berlaku'],
    ['dokumen_spmi', 'pengendalian', 'SPMI/RTM/2025', 2025, 'Notulen Rapat Tinjauan Manajemen', 'Management Review Minutes', null, 'berlaku'],
    ['dokumen_spmi', 'peningkatan', 'SPMI/PEN/2025', 2025, 'Rencana Peningkatan Standar', 'Standards Improvement Plan', null, 'berlaku'],
    ['laporan_kinerja', null, 'LKT/2024', 2024, 'Laporan Kinerja KPMAI 2024', 'KPMAI Performance Report 2024', null, 'berlaku'],
    ['renstra', null, 'RENSTRA/2025-2029', 2025, 'Renstra Mutu 2025–2029', 'Quality Strategic Plan 2025–2029', null, 'berlaku'],
    ['materi', null, null, 2025, 'Materi Sosialisasi Standar Baru', 'New Standards Dissemination Slides', null, 'berlaku'],
    ['publikasi', null, null, 2025, 'Artikel: Implementasi SPMI di PT Swasta', 'Article: IQAS Implementation in Private Universities', null, 'berlaku'],
  ];
  for (const [kind, stage, no, yr, ti, te, unit, st] of docs)
    await query(`INSERT INTO documents (kind, spmi_stage, doc_number, doc_year, title_id, title_en, unit_id, status, url, description_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Dokumen contoh.')`, [kind, stage, no, yr, ti, te, unit ? U[unit] : null, st, 'https://example.org/contoh.pdf']);

  // auditor, periode, audit, temuan
  const aud = [];
  for (const [n, u, exp] of [['Dr. Auditor Satu', 'FEB', 'Manajemen mutu'], ['Auditor Dua, M.T.', 'FT', 'Teknologi informasi'], ['Auditor Tiga, M.Pd.', 'FKIP', 'Pendidikan'], ['Auditor Empat, S.H., M.H.', 'FH', 'Hukum & tata kelola']])
    aud.push((await one(`INSERT INTO auditors (name, unit_id, cert_number, cert_body, cert_valid_until, expertise) VALUES ($1,$2,$3,'LSP Mutu (contoh)',$4,$5) RETURNING id`, [n, U[u], 'CERT-' + n.length + '/2024', ymd(400), exp])).id);
  const per = await one(`INSERT INTO ami_periods (name, year, start_date, end_date, scope_id, scope_en, standards, status) VALUES ('AMI Siklus 2026', 2026, $1, $2, 'Standar pendidikan, penelitian, dan pengabdian pada prodi serta unit pendukung.', 'Education, research and community-service standards for programmes and support units.', 'SN-Dikti + Standar UIKA', 'berjalan') RETURNING id`, [ymd(-30), ymd(60)]);
  const targets = [['Teknik Informatika', 'S1', -10, 'selesai'], ['Manajemen', 'S1', -5, 'selesai'], ['Keperawatan', 'S1', 3, 'terjadwal'], ['Ilmu Hukum', 'S1', 6, 'terjadwal'], ['Akuntansi', 'S1', 10, 'terjadwal']];
  const audits = [];
  for (const [n, l, off, st] of targets) {
    const a = await one(`INSERT INTO ami_audits (period_id, prodi_id, start_at, end_at, mode, location, lead_auditor_id, status) VALUES ($1,$2,$3,$4,'hybrid','Ruang Rapat Rektorat',$5,$6) RETURNING id`, [per.id, pid(n, l), day(off), day(off, 15), aud[audits.length % aud.length], st]);
    audits.push(a.id); await query('INSERT INTO ami_audit_auditors (audit_id, auditor_id, role) VALUES ($1,$2,$3), ($1,$4,$5)', [a.id, aud[audits.length % aud.length], 'ketua', aud[(audits.length + 1) % aud.length], 'anggota']);
  }
  const ua = await one(`INSERT INTO ami_audits (period_id, unit_id, start_at, end_at, mode, location, lead_auditor_id, status) VALUES ($1,$2,$3,$4,'offline','Kantor LPPM',$5,'terjadwal') RETURNING id`, [per.id, U.LPPM, day(14), day(14, 15), aud[0]]);
  void ua;
  const finds = [[0, 'mayor', 'Dokumen kurikulum belum ditinjau tahunan.', 'terverifikasi'], [0, 'minor', 'Bukti rapat kaprodi tidak lengkap.', 'ditutup'], [1, 'minor', 'Evaluasi dosen oleh mahasiswa belum dianalisis.', 'rtl_diajukan'], [1, 'observasi', 'Perlu penyeragaman format RPS.', 'terbuka'], [1, 'ofi', 'Peluang kerja sama internasional.', 'terbuka']];
  for (const [i, cat, d, st] of finds) await query(`INSERT INTO ami_findings (audit_id, standard, category, description, rtl, due_date, status) VALUES ($1,'Standar proses',$2,$3,$4,$5,$6)`, [audits[i], cat, d, st === 'terbuka' ? null : 'RTL contoh', st === 'terbuka' ? ymd(-3) : ymd(20), st]);

  // kegiatan
  const ev = [['ami', 'Opening Meeting AMI Siklus 2026', 'AMI 2026 Opening Meeting', -28, false, null, 'Aula Rektorat'], ['workshop', 'Workshop Penyusunan LED dan LKPS', 'LED & LKPS Preparation Workshop', 7, true, 40, 'Ruang Sidang Utama'],
    ['sosialisasi', 'Sosialisasi Standar Mutu Baru', 'New Quality Standards Dissemination', 12, true, null, 'Daring (Zoom)'], ['rtm', 'Rapat Tinjauan Manajemen Semester Ganjil', 'Management Review Meeting', 25, false, null, 'Ruang Rektor'],
    ['pelatihan', 'Pelatihan Auditor Internal', 'Internal Auditor Training', 35, true, 25, 'Lab Komputer FT'], ['benchmarking', 'Benchmarking SPMI ke PTN Mitra', 'IQAS Benchmarking Visit', 50, false, null, 'Kampus mitra'], ['simulasi', 'Simulasi Asesmen Lapangan Prodi', 'Programme Site Assessment Simulation', 18, false, null, 'Fakultas Teknik']];
  let k = 0;
  for (const [type, ti, te, off, reg, q, loc] of ev) await query(`INSERT INTO events (slug, type, title_id, title_en, description_id, start_at, end_at, location, mode, registration_open, quota, organizer) VALUES ($1,$2,$3,$4,'<p>Kegiatan contoh.</p>',$5,$6,$7,$8,$9,$10,'KPMAI')`,
    [`kegiatan-contoh-${++k}`, type, ti, te, day(off), day(off, 12), loc, loc.startsWith('Daring') ? 'online' : 'offline', reg, q]);

  // berita, benchmarking
  await query(`INSERT INTO news (slug, kind, title_id, title_en, summary_id, summary_en, body_id, pinned) VALUES
    ('ami-siklus-2026-dimulai','berita','AMI Siklus 2026 Resmi Dimulai','2026 AMI Cycle Begins','Audit mutu internal dimulai dengan opening meeting.','The internal quality audit started with an opening meeting.','<p>Berita contoh.</p>', true),
    ('workshop-led-lkps','berita','Workshop LED dan LKPS Dibuka','LED & LKPS Workshop Opens','Pendaftaran workshop sudah dibuka.','Workshop registration is open.','<p>Berita contoh.</p>', false),
    ('pengumuman-jadwal-ami','pengumuman','Pengumuman Jadwal AMI','AMI Schedule Announcement','Jadwal audit tersedia pada halaman AMI.','The audit schedule is available on the AMI page.','<p>Pengumuman contoh.</p>', true)`);
  await query(`INSERT INTO benchmarks (scope, partner, country, held_on, topic_id, topic_en, outcome_id, outcome_en) VALUES
    ('nasional','PTN Mitra (contoh)','Indonesia',$1,'Praktik baik SPMI','SPMI good practices','Adopsi format RTL.','Adopted the RTL format.'),
    ('internasional','Universitas Mitra (contoh)','Malaysia',$2,'Kesiapan akreditasi internasional','International accreditation readiness','Rencana kerja sama asesmen.','Plan for joint assessment.')`, [ymd(-90), ymd(-200)]);

  // layanan
  await query(`INSERT INTO service_requests (code, kind, name, email, unit_id, subject, details, status) VALUES ('REQ-DEMO001','pendampingan_akreditasi','Pemohon Contoh','pemohon@contoh.test',$1,'Pendampingan LED prodi','Mohon pendampingan penyusunan LED untuk akreditasi tahun depan.','baru')`, [U.FT]);
  for (let i = 0; i < 6; i++) await query(`INSERT INTO satisfaction_responses (respondent, service, speed, clarity, friendliness, usefulness) VALUES ($1,$2,$3,$4,$5,$6)`, [['dosen', 'tendik', 'mahasiswa'][i % 3], ['pendampingan', 'ami', 'dokumen'][i % 3], 4 + (i % 2), 4, 5, 4 + (i % 2)]);
  await query(`INSERT INTO whistle_reports (code, category, description, status) VALUES ('WB-DEMO0001','aspirasi','Usulan contoh agar jadwal AMI diumumkan lebih awal.','diterima')`);
  console.log(`[seed-demo] data contoh dibuat. Akun: editor@contoh.test, pimpinan@contoh.test — kata sandi seragam: ${DEMO_PW}`);
};
