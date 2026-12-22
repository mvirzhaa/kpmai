// Konfigurasi semua resource yang dikelola lewat Admin CMS KPMAI.
// Peran: admin = semua; editor = konten (kecuali resource ber-roles ['admin']); pimpinan = hanya dasbor (baca).
const settings = require('../settings');

const F = (name, label, type = 'text', o = {}) => ({ name, label, type, ...o });
const C = (key, label, type = 'text', o = {}) => ({ key, label, type, ...o });
const now = (values) => { values.updated_at = new Date(); };
const PUB = F('published', 'Tampilkan di situs', 'checkbox', { default: true });
const SORT = F('sort', 'Urutan', 'number', { default: 0, help: 'Angka kecil tampil lebih dulu.' });

const UNIT = { type: 'fk', ref: { table: 'units', label: 'name_id', order: 'kind, sort, name_id' } };
const PRODI = { type: 'fk', ref: { from: 'prodi p JOIN units u ON u.id = p.unit_id', value: 'p.id', label: "p.level || ' ' || p.name || ' — ' || COALESCE(u.code, u.name_id)", order: 'u.sort, p.name' } };
const AUDITOR = { type: 'fk', ref: { table: 'auditors', label: 'name', order: 'name' } };
const EVENT_TYPES = [['ami', 'Audit Mutu Internal'], ['workshop', 'Workshop'], ['sosialisasi', 'Sosialisasi'], ['pelatihan', 'Pelatihan'], ['rtm', 'Rapat Tinjauan Manajemen'], ['benchmarking', 'Benchmarking'], ['visitasi', 'Visitasi / Asesmen'], ['simulasi', 'Simulasi Asesmen'], ['rapat', 'Rapat / Koordinasi'], ['lainnya', 'Kegiatan lain']];
const MODES = [['offline', 'Tatap muka'], ['online', 'Daring'], ['hybrid', 'Hybrid']];
const DOC_KINDS = [['regulasi_internal', 'Regulasi internal'], ['regulasi_eksternal', 'Regulasi eksternal'], ['sop', 'SOP'], ['template', 'Template / formulir'], ['panduan', 'Panduan teknis'], ['pedoman_ami', 'Pedoman AMI'], ['instrumen_ami', 'Instrumen AMI'], ['daftar_tilik', 'Daftar tilik'], ['dokumen_spmi', 'Dokumen pendukung SPMI'], ['laporan_kinerja', 'Laporan kinerja tahunan'], ['renstra', 'Renstra / program kerja'], ['materi', 'Materi desiminasi'], ['publikasi', 'Publikasi']];
const STAGES = [['umum', 'Umum'], ['penetapan', 'Penetapan'], ['pelaksanaan', 'Pelaksanaan'], ['evaluasi', 'Evaluasi'], ['pengendalian', 'Pengendalian'], ['peningkatan', 'Peningkatan']];
const RANKS = [['unggul', 'Unggul (A)'], ['baik_sekali', 'Baik Sekali (B)'], ['baik', 'Baik (C)'], ['sementara', 'Terakreditasi Sementara'], ['tersertifikasi', 'Tersertifikasi (internasional)'], ['proses', 'Dalam proses']];
const REQ_STATUS = [['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai'], ['ditolak', 'Ditolak']];

const R = {};

// ---------------------------------------------------------------- SITUS
R.settings = {
  group: 'Situs', label: 'Pengaturan Situs', singular: 'Pengaturan', table: 'settings', pk: 'key', orderBy: 't.key',
  search: ['t.key', 't.value_id'],
  list: [C('key', 'Kunci'), C('value_id', 'Nilai (ID)', 'trunc'), C('value_en', 'Nilai (EN)', 'trunc')],
  fields: [F('key', 'Kunci', 'text', { required: true, readonlyOnEdit: true, help: 'mis. address, email, phone, whatsapp, hours, hero_title, hero_subtitle, exec_summary, footer_about, map_embed, map_link, ami_portal_url, ami_portal_label' }),
    F('value_id', 'Nilai (ID)', 'textarea'), F('value_en', 'Nilai (EN)', 'textarea')],
  after: () => settings.clear(),
};
R.pages = {
  group: 'Situs', label: 'Halaman Teks (semua bagian sitemap)', singular: 'Halaman', table: 'pages', orderBy: 't.slug', search: ['t.slug', 't.title_id', 't.title_en'],
  list: [C('slug', 'Alamat'), C('title_id', 'Judul'), C('updated_at', 'Diubah', 'datetime'), C('published', 'Tampil', 'bool')],
  fields: [F('slug', 'Alamat (slug)', 'slug', { required: true, allowSlash: true, help: 'Harus sama dengan alamat di sitemap tanpa "/" depan, mis. profil-kpmai/sejarah-dan-dasar-pembentukan' }),
    F('section', 'Bagian'), F('title_id', 'Judul (ID)', 'text', { required: true }), F('title_en', 'Judul (EN)'),
    F('summary_id', 'Ringkasan (ID)', 'textarea', { rows: 2 }), F('summary_en', 'Ringkasan (EN)', 'textarea', { rows: 2 }),
    F('body_id', 'Isi (ID)', 'html', { help: 'HTML diperbolehkan (h2, h3, p, ul, ol, table, a, img). Skrip dibuang otomatis.' }),
    F('body_en', 'Isi (EN)', 'html'), F('image', 'Gambar sampul', 'image'), SORT, PUB],
  before: (v) => now(v),
};
R.quick_links = {
  group: 'Situs', label: 'Akses Cepat & Tautan Sistem Terkait', singular: 'Tautan', table: 'quick_links', orderBy: 't.grp, t.sort, t.id', search: ['t.title_id', 't.url'],
  list: [C('title_id', 'Judul'), C('grp', 'Kelompok', 'badge'), C('url', 'Alamat', 'trunc'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'grp', label: 'Kelompok', options: [['akses_cepat', 'Akses cepat'], ['sistem_terkait', 'Sistem terkait']] }],
  fields: [F('grp', 'Kelompok', 'select', { required: true, default: 'akses_cepat', options: [['akses_cepat', 'Akses cepat (beranda)'], ['sistem_terkait', 'Tautan sistem terkait']] }),
    F('title_id', 'Judul (ID)', 'text', { required: true }), F('title_en', 'Judul (EN)'), F('desc_id', 'Keterangan singkat (ID)'), F('desc_en', 'Keterangan singkat (EN)'),
    F('url', 'Alamat tujuan', 'url', { required: true, help: 'Alamat internal (mis. /dokumen-peraturan-dan-sop/pencarian-dokumen) atau https://…' }), F('icon', 'Ikon (emoji)'), SORT, PUB],
};

// ---------------------------------------------------------------- PROFIL & UNIT KERJA
R.staff = {
  group: 'Profil & Unit Kerja', label: 'Pimpinan & Sekretariat KPMAI', singular: 'Anggota', table: 'staff', orderBy: `CASE t.kind WHEN 'pimpinan' THEN 0 ELSE 1 END, t.sort, t.name`, search: ['t.name', 't.position_id'],
  list: [C('name', 'Nama'), C('kind', 'Kelompok', 'badge'), C('position_id', 'Jabatan'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'kind', label: 'Kelompok', options: [['pimpinan', 'Pimpinan'], ['sekretariat', 'Sekretariat']] }],
  fields: [F('name', 'Nama (beserta gelar)', 'text', { required: true }), F('kind', 'Kelompok', 'select', { required: true, default: 'sekretariat', options: [['pimpinan', 'Pimpinan'], ['sekretariat', 'Sekretariat']] }),
    F('position_id', 'Jabatan (ID)'), F('position_en', 'Jabatan (EN)'), F('email', 'Email', 'email'), F('photo', 'Foto', 'image'),
    F('bio_id', 'Profil singkat (ID)', 'textarea', { rows: 3 }), F('bio_en', 'Profil singkat (EN)', 'textarea', { rows: 3 }), SORT, PUB],
};
R.units = {
  group: 'Profil & Unit Kerja', label: 'Fakultas, Pascasarjana, Lembaga, Biro & Unit', singular: 'Unit', table: 'units', orderBy: `CASE t.kind WHEN 'fakultas' THEN 0 WHEN 'pascasarjana' THEN 1 WHEN 'lembaga' THEN 2 WHEN 'biro' THEN 3 ELSE 4 END, t.sort, t.name_id`, search: ['t.name_id', 't.name_en', 't.code'],
  list: [C('code', 'Kode'), C('name_id', 'Nama'), C('kind', 'Jenis', 'badge'), C('head_name', 'Pimpinan'), C('auditable', 'Diaudit', 'bool'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'kind', label: 'Jenis', options: [['fakultas', 'Fakultas'], ['pascasarjana', 'Pascasarjana'], ['lembaga', 'Lembaga'], ['biro', 'Biro'], ['unit', 'Unit pendukung']] }],
  fields: [F('kind', 'Jenis', 'select', { required: true, default: 'fakultas', options: [['fakultas', 'Fakultas'], ['pascasarjana', 'Sekolah Pascasarjana'], ['lembaga', 'Lembaga'], ['biro', 'Biro'], ['unit', 'Unit pendukung']] }),
    F('code', 'Kode / singkatan'), F('name_id', 'Nama (ID)', 'text', { required: true }), F('name_en', 'Nama (EN)'), F('head_name', 'Pimpinan (Dekan/Ketua/Kepala)'),
    F('email', 'Email', 'email'), F('phone', 'Telepon'), F('description_id', 'Deskripsi (ID)', 'textarea', { rows: 3 }), F('description_en', 'Deskripsi (EN)', 'textarea', { rows: 3 }),
    F('auditable', 'Termasuk sasaran AMI (dihitung pada cakupan AMI)', 'checkbox', { default: true }), SORT, PUB],
};
R.prodi = {
  group: 'Profil & Unit Kerja', label: 'Program Studi', singular: 'Program studi', table: 'prodi', from: 'prodi t JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_code', orderBy: 'u.sort, t.sort, t.name', search: ['t.name', 'u.code', 'u.name_id'],
  list: [C('unit_code', 'Fakultas/Sekolah'), C('name', 'Program studi'), C('level', 'Jenjang', 'badge'), C('accreditor', 'Lembaga akreditasi'), C('active', 'Aktif', 'bool')],
  filters: [{ name: 'unit_id', label: 'Fakultas/Sekolah', column: 't.unit_id', ref: { table: 'units', label: 'name_id', order: 'name_id' } }, { name: 'level', label: 'Jenjang', options: [['D3', 'D3'], ['D4', 'D4'], ['S1', 'S1'], ['Profesi', 'Profesi'], ['S2', 'S2'], ['S3', 'S3']] }],
  fields: [F('unit_id', 'Fakultas / Sekolah', 'fk', { ...UNIT, required: true }), F('name', 'Nama program studi', 'text', { required: true }),
    F('level', 'Jenjang', 'select', { required: true, default: 'S1', options: [['D3', 'D3'], ['D4', 'D4'], ['S1', 'S1'], ['Profesi', 'Profesi'], ['S2', 'S2'], ['S3', 'S3']] }),
    F('accreditor', 'Lembaga akreditasi (BAN-PT / nama LAM)', 'text', { list: ['BAN-PT', 'LAMEMBA', 'LAM-TEKNIK', 'LAMDIK', 'LAMINFOKOM', 'LAMSAMA', 'LAM-PTKes', 'LAMPTAI', 'LAMHUKUM'] }),
    F('active', 'Aktif (dihitung pada KPI & cakupan AMI)', 'checkbox', { default: true }), SORT],
};
R.pics = {
  group: 'Profil & Unit Kerja', label: 'GJM / UPM / PIC Mutu', singular: 'PIC mutu', table: 'pics', from: 'pics t LEFT JOIN units u ON u.id = t.unit_id LEFT JOIN prodi p ON p.id = t.prodi_id', select: 't.*, COALESCE(p.name, u.name_id) AS area', orderBy: `t.role, t.sort, t.name`, search: ['t.name', 'p.name', 'u.name_id', 't.email'],
  list: [C('name', 'Nama'), C('role', 'Peran', 'badge'), C('area', 'Unit / Prodi'), C('email', 'Email'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'role', label: 'Peran', options: [['GJM', 'GJM'], ['UPM', 'UPM'], ['PIC', 'PIC']] }],
  fields: [F('role', 'Peran', 'select', { required: true, default: 'UPM', options: [['GJM', 'GJM (fakultas)'], ['UPM', 'UPM (prodi/unit)'], ['PIC', 'PIC dokumen']] }), F('name', 'Nama', 'text', { required: true }),
    F('unit_id', 'Unit / fakultas', 'fk', UNIT), F('prodi_id', 'Program studi (bila UPM prodi)', 'fk', PRODI), F('email', 'Email', 'email'), F('phone', 'Telepon / WA'), F('sk_number', 'Nomor SK penugasan'), SORT, PUB],
  before: (v, { errors }) => { if (!v.unit_id && !v.prodi_id) errors.push('Isi salah satu: unit/fakultas atau program studi.'); },
};

// ---------------------------------------------------------------- DOKUMEN
R.documents = {
  group: 'Dokumen & SPMI', label: 'Dokumen, Regulasi, SOP & Panduan', singular: 'Dokumen', table: 'documents', from: 'documents t LEFT JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_name',
  orderBy: 't.doc_year DESC NULLS LAST, t.id DESC', search: ['t.title_id', 't.title_en', 't.doc_number'],
  list: [C('title_id', 'Judul', 'trunc'), C('kind', 'Jenis', 'badge'), C('doc_number', 'Nomor SK'), C('doc_year', 'Tahun'), C('status', 'Status', 'badge'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'kind', label: 'Jenis', options: DOC_KINDS }, { name: 'status', label: 'Status', options: [['berlaku', 'Berlaku'], ['arsip', 'Arsip'], ['dicabut', 'Dicabut']] }],
  fields: [F('kind', 'Jenis dokumen', 'select', { required: true, options: DOC_KINDS }),
    F('spmi_stage', 'Tahap SPMI (untuk dokumen pendukung SPMI)', 'select', { options: STAGES, help: 'Menentukan di halaman tahap PPEPP mana dokumen tampil.' }),
    F('doc_number', 'Nomor SK / dokumen'), F('doc_year', 'Tahun', 'number'), F('title_id', 'Judul (ID)', 'text', { required: true }), F('title_en', 'Judul (EN)'),
    F('description_id', 'Keterangan (ID)', 'textarea', { rows: 2 }), F('description_en', 'Keterangan (EN)', 'textarea', { rows: 2 }),
    F('unit_id', 'Unit (wajib untuk SOP per unit)', 'fk', UNIT), F('status', 'Status', 'select', { required: true, default: 'berlaku', options: [['berlaku', 'Berlaku'], ['arsip', 'Arsip'], ['dicabut', 'Dicabut']] }),
    F('effective_date', 'Tanggal berlaku', 'date'), F('file', 'Berkas (PDF dsb.)', 'file'), F('url', 'atau tautan luar', 'url', { help: 'Dipakai bila tidak ada berkas.' }), PUB],
  before: (v, { errors }) => { now(v); if (v.kind === 'sop' && !v.unit_id) errors.push('SOP harus dikaitkan dengan unit agar terindeks per unit.'); },
};

// ---------------------------------------------------------------- AMI
R.auditors = {
  group: 'Audit Mutu Internal', label: 'Auditor Internal', singular: 'Auditor', table: 'auditors', from: 'auditors t LEFT JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_name', orderBy: 't.name', search: ['t.name', 't.cert_number', 't.expertise'],
  list: [C('name', 'Nama'), C('unit_name', 'Unit'), C('cert_number', 'No. sertifikat'), C('cert_valid_until', 'Berlaku s.d.', 'date'), C('status', 'Status', 'badge'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'status', label: 'Status', options: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif'], ['pelatihan', 'Dalam pelatihan']] }],
  fields: [F('name', 'Nama (beserta gelar)', 'text', { required: true }), F('nidn', 'NIDN / NIP'), F('unit_id', 'Unit asal', 'fk', UNIT), F('cert_number', 'Nomor sertifikat auditor'), F('cert_body', 'Lembaga penerbit'),
    F('cert_valid_until', 'Sertifikat berlaku sampai', 'date'), F('expertise', 'Bidang keahlian'), F('status', 'Status', 'select', { required: true, default: 'aktif', options: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif'], ['pelatihan', 'Dalam pelatihan']] }),
    F('photo', 'Foto', 'image'), PUB],
};
R.ami_periods = {
  group: 'Audit Mutu Internal', label: 'Periode AMI', singular: 'Periode AMI', table: 'ami_periods', orderBy: 't.year DESC, t.start_date DESC NULLS LAST', search: ['t.name', 't.standards'],
  list: [C('name', 'Periode'), C('year', 'Tahun'), C('start_date', 'Mulai', 'date'), C('end_date', 'Selesai', 'date'), C('status', 'Status', 'badge'), C('published', 'Tampil', 'bool')],
  fields: [F('name', 'Nama periode', 'text', { required: true, help: 'mis. AMI Siklus Genap 2025/2026' }), F('year', 'Tahun', 'number', { required: true }), F('start_date', 'Mulai', 'date'), F('end_date', 'Selesai', 'date'),
    F('scope_id', 'Ruang lingkup (ID)', 'textarea', { rows: 3 }), F('scope_en', 'Ruang lingkup (EN)', 'textarea', { rows: 3 }), F('standards', 'Standar yang diaudit (pisahkan koma)'),
    F('status', 'Status', 'select', { required: true, default: 'rencana', options: [['rencana', 'Direncanakan'], ['berjalan', 'Berjalan'], ['selesai', 'Selesai']] }), PUB],
  before: (v, { errors }) => { if (v.start_date && v.end_date && v.end_date < v.start_date) errors.push('Tanggal selesai tidak boleh sebelum tanggal mulai.'); },
};
R.ami_audits = {
  group: 'Audit Mutu Internal', label: 'Jadwal Audit (auditee)', singular: 'Jadwal audit',
  table: 'ami_audits', from: 'ami_audits t JOIN ami_periods per ON per.id = t.period_id LEFT JOIN prodi p ON p.id = t.prodi_id LEFT JOIN units u ON u.id = t.unit_id LEFT JOIN auditors a ON a.id = t.lead_auditor_id',
  select: `t.*, per.name AS period_name, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee, a.name AS lead_name`, orderBy: 't.start_at DESC', search: ['p.name', 'u.name_id', 'per.name'],
  list: [C('period_name', 'Periode'), C('auditee', 'Auditee'), C('start_at', 'Waktu', 'datetime'), C('lead_name', 'Ketua auditor'), C('status', 'Status', 'badge'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'period_id', label: 'Periode', column: 't.period_id', ref: { table: 'ami_periods', label: 'name', order: 'year DESC, name' } }, { name: 'status', label: 'Status', options: [['terjadwal', 'Terjadwal'], ['selesai', 'Selesai'], ['ditunda', 'Ditunda'], ['batal', 'Dibatalkan']] }],
  fields: [F('period_id', 'Periode AMI', 'fk', { type: 'fk', required: true, ref: { table: 'ami_periods', label: 'name', order: 'year DESC, name' } }), F('prodi_id', 'Auditee: program studi', 'fk', PRODI), F('unit_id', 'Auditee: unit/fakultas/lembaga', 'fk', UNIT),
    F('start_at', 'Mulai', 'datetime', { required: true }), F('end_at', 'Selesai', 'datetime'), F('mode', 'Cara pelaksanaan', 'select', { required: true, default: 'offline', options: MODES }), F('location', 'Lokasi / tautan'),
    F('scope_id', 'Ruang lingkup (ID)', 'textarea', { rows: 2 }), F('scope_en', 'Ruang lingkup (EN)', 'textarea', { rows: 2 }), F('lead_auditor_id', 'Ketua auditor', 'fk', AUDITOR),
    F('status', 'Status', 'select', { required: true, default: 'terjadwal', options: [['terjadwal', 'Terjadwal'], ['selesai', 'Selesai'], ['ditunda', 'Ditunda'], ['batal', 'Dibatalkan']] }),
    F('show_in_calendar', 'Tampilkan di kalender kegiatan', 'checkbox', { default: true }), PUB],
  before: (v, { errors }) => {
    if (!v.prodi_id && !v.unit_id) errors.push('Pilih auditee: program studi atau unit.');
    if (v.prodi_id && v.unit_id) errors.push('Pilih salah satu auditee saja: program studi atau unit.');
    if (v.start_at && v.end_at && v.end_at < v.start_at) errors.push('Waktu selesai tidak boleh sebelum waktu mulai.');
  },
};
R.ami_audit_auditors = {
  group: 'Audit Mutu Internal', label: 'Penugasan Auditor', singular: 'Penugasan', table: 'ami_audit_auditors',
  from: 'ami_audit_auditors t JOIN ami_audits au ON au.id = t.audit_id JOIN ami_periods per ON per.id = au.period_id LEFT JOIN prodi p ON p.id = au.prodi_id LEFT JOIN units u ON u.id = au.unit_id JOIN auditors a ON a.id = t.auditor_id',
  select: `t.*, per.name AS period_name, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee, a.name AS auditor_name`, orderBy: 'au.start_at DESC, t.id', search: ['a.name', 'p.name', 'u.name_id'],
  list: [C('period_name', 'Periode'), C('auditee', 'Auditee'), C('auditor_name', 'Auditor'), C('role', 'Peran', 'badge')],
  fields: [F('audit_id', 'Jadwal audit', 'fk', { type: 'fk', required: true, ref: { from: `ami_audits au JOIN ami_periods per ON per.id = au.period_id LEFT JOIN prodi p ON p.id = au.prodi_id LEFT JOIN units u ON u.id = au.unit_id`, value: 'au.id', label: `per.name || ' — ' || COALESCE(p.level || ' ' || p.name, u.name_id)`, order: 'au.start_at DESC' } }),
    F('auditor_id', 'Auditor', 'fk', { ...AUDITOR, required: true }), F('role', 'Peran', 'select', { required: true, default: 'anggota', options: [['ketua', 'Ketua'], ['anggota', 'Anggota'], ['observer', 'Pengamat']] })],
};
R.ami_findings = {
  group: 'Audit Mutu Internal', label: 'Temuan, RTL & Verifikasi', singular: 'Temuan', table: 'ami_findings',
  from: 'ami_findings t JOIN ami_audits au ON au.id = t.audit_id JOIN ami_periods per ON per.id = au.period_id LEFT JOIN prodi p ON p.id = au.prodi_id LEFT JOIN units u ON u.id = au.unit_id',
  select: `t.*, per.name AS period_name, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee`, orderBy: 't.id DESC', search: ['t.description', 't.standard', 'p.name', 'u.name_id'],
  list: [C('period_name', 'Periode'), C('auditee', 'Auditee'), C('standard', 'Standar'), C('category', 'Kategori', 'badge'), C('status', 'Status', 'badge'), C('due_date', 'Batas RTL', 'date')],
  filters: [{ name: 'status', label: 'Status', options: [['terbuka', 'Terbuka'], ['rtl_diajukan', 'RTL diajukan'], ['terverifikasi', 'Terverifikasi'], ['ditutup', 'Ditutup']] }, { name: 'category', label: 'Kategori', options: [['observasi', 'Observasi'], ['minor', 'Minor'], ['mayor', 'Mayor'], ['ofi', 'Peluang peningkatan']] }],
  fields: [F('audit_id', 'Jadwal audit', 'fk', { type: 'fk', required: true, ref: { from: `ami_audits au JOIN ami_periods per ON per.id = au.period_id LEFT JOIN prodi p ON p.id = au.prodi_id LEFT JOIN units u ON u.id = au.unit_id`, value: 'au.id', label: `per.name || ' — ' || COALESCE(p.level || ' ' || p.name, u.name_id)`, order: 'au.start_at DESC' } }),
    F('standard', 'Standar / butir'), F('category', 'Kategori', 'select', { required: true, default: 'minor', options: [['observasi', 'Observasi'], ['minor', 'Ketidaksesuaian minor'], ['mayor', 'Ketidaksesuaian mayor'], ['ofi', 'Peluang peningkatan']] }),
    F('description', 'Uraian temuan', 'textarea', { required: true, rows: 4 }), F('rtl', 'Rencana tindak lanjut (RTL) auditee', 'textarea', { rows: 3 }), F('due_date', 'Batas waktu RTL', 'date'),
    F('status', 'Status', 'select', { required: true, default: 'terbuka', options: [['terbuka', 'Terbuka'], ['rtl_diajukan', 'RTL diajukan'], ['terverifikasi', 'Terverifikasi'], ['ditutup', 'Ditutup']] }),
    F('verified_at', 'Tanggal verifikasi', 'date'), F('verification_note', 'Catatan verifikasi', 'textarea', { rows: 2 })],
  before: (v, { errors }) => { if (['terverifikasi', 'ditutup'].includes(v.status) && !v.verified_at) v.verified_at = new Date().toISOString().slice(0, 10); if (v.status === 'rtl_diajukan' && !v.rtl) errors.push('Isi RTL sebelum status diubah menjadi "RTL diajukan".'); },
};

// ---------------------------------------------------------------- AKREDITASI
R.accreditations = {
  group: 'Akreditasi', label: 'Akreditasi & Sertifikasi', singular: 'Akreditasi', table: 'accreditations', from: 'accreditations t LEFT JOIN prodi p ON p.id = t.prodi_id', select: `t.*, COALESCE(p.level || ' ' || p.name, 'Institusi') AS subject`,
  orderBy: 't.scope, t.valid_until DESC NULLS LAST, t.id DESC', search: ['t.body', 't.sk_number', 'p.name'],
  list: [C('subject', 'Objek'), C('scope', 'Cakupan', 'badge'), C('body', 'Lembaga'), C('rank', 'Peringkat', 'badge'), C('sk_number', 'No. SK', 'trunc'), C('valid_until', 'Berlaku s.d.', 'date'), C('verified', 'Terverifikasi', 'bool')],
  filters: [{ name: 'scope', label: 'Cakupan', options: [['institusi', 'Institusi'], ['prodi', 'Program studi'], ['internasional', 'Internasional']] }],
  fields: [F('scope', 'Cakupan', 'select', { required: true, default: 'prodi', options: [['institusi', 'Institusi (BAN-PT)'], ['prodi', 'Program studi'], ['internasional', 'Internasional']] }), F('prodi_id', 'Program studi (bila cakupan prodi; boleh juga untuk akreditasi internasional prodi)', 'fk', PRODI),
    F('body', 'Lembaga akreditasi / sertifikasi', 'text', { required: true, list: ['BAN-PT', 'LAMEMBA', 'LAM-TEKNIK', 'LAMDIK', 'LAMINFOKOM', 'LAM-PTKes', 'LAMSAMA', 'AUN-QA', 'ASIIN', 'ABET', 'ISO 21001'] }),
    F('rank', 'Peringkat / status', 'select', { required: true, options: RANKS }), F('sk_number', 'Nomor SK / sertifikat'), F('sk_date', 'Tanggal SK', 'date'), F('valid_until', 'Berlaku sampai', 'date'),
    F('file', 'Berkas sertifikat / SK (PDF)', 'file'), F('verified', 'Terverifikasi KPMAI (wajib untuk tampil di arsip publik)', 'checkbox', { help: 'Centang setelah KPMAI mencocokkan berkas dengan dokumen asli.' }), F('notes', 'Catatan internal', 'textarea', { rows: 2 }), PUB],
  before: (v, { existing, errors }) => { if (v.scope === 'prodi' && !v.prodi_id) errors.push('Pilih program studi untuk akreditasi berjenis program studi.'); if (v.scope === 'institusi') v.prodi_id = null; if (v.verified && !(v.file || (existing && existing.file && v.file !== null))) errors.push('Unggah berkas SK/sertifikat sebelum menandai "terverifikasi" (atau hapus centang).'); },
};
R.new_programs = {
  group: 'Akreditasi', label: 'Prodi Baru (tahapan)', singular: 'Prodi baru', table: 'new_programs', from: 'new_programs t LEFT JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_name', orderBy: 't.sort, t.target_date NULLS LAST, t.id', search: ['t.name'],
  list: [C('name', 'Program studi'), C('level', 'Jenjang'), C('unit_name', 'Fakultas'), C('stage', 'Tahap', 'badge'), C('target_date', 'Target', 'date'), C('published', 'Tampil', 'bool')],
  fields: [F('name', 'Nama program studi', 'text', { required: true }), F('level', 'Jenjang', 'select', { required: true, default: 'S1', options: [['D3', 'D3'], ['D4', 'D4'], ['S1', 'S1'], ['Profesi', 'Profesi'], ['S2', 'S2'], ['S3', 'S3']] }), F('unit_id', 'Fakultas / Sekolah', 'fk', UNIT),
    F('stage', 'Tahap saat ini', 'select', { required: true, default: 'usulan', options: [['usulan', 'Usulan'], ['izin_pendirian', 'Izin pendirian'], ['akreditasi_minimum', 'Akreditasi minimum'], ['beroperasi', 'Beroperasi'], ['ditunda', 'Ditunda']] }),
    F('target_date', 'Target tahap berikutnya', 'date'), F('sk_number', 'Nomor SK izin / akreditasi'), F('notes_id', 'Catatan (ID)', 'textarea', { rows: 2 }), F('notes_en', 'Catatan (EN)', 'textarea', { rows: 2 }), SORT, PUB],
};

// ---------------------------------------------------------------- KEGIATAN
R.events = {
  group: 'Kegiatan', label: 'Kalender Kegiatan (Event)', singular: 'Kegiatan', table: 'events', orderBy: 't.start_at DESC', search: ['t.title_id', 't.title_en', 't.location', 't.organizer'],
  list: [C('title_id', 'Kegiatan', 'trunc'), C('type', 'Jenis', 'badge'), C('start_at', 'Mulai', 'datetime'), C('location', 'Lokasi', 'trunc'), C('registration_open', 'Pendaftaran', 'bool'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'type', label: 'Jenis', options: EVENT_TYPES }],
  rowActions: [{ label: 'Peserta', href: (row, base) => `${base}/event_registrations?q=${encodeURIComponent(row.title_id)}`, when: (row) => row.registration_open }],
  fields: [F('title_id', 'Judul (ID)', 'text', { required: true }), F('title_en', 'Judul (EN)'), F('slug', 'Alamat (slug)', 'slug', { from: 'title_id', help: 'Dibuat otomatis dari judul bila dikosongkan.' }),
    F('type', 'Jenis kegiatan', 'select', { required: true, default: 'workshop', options: EVENT_TYPES }), F('start_at', 'Mulai', 'datetime', { required: true }), F('end_at', 'Selesai', 'datetime'),
    F('all_day', 'Sehari penuh (tanpa jam)', 'checkbox'), F('mode', 'Cara pelaksanaan', 'select', { required: true, default: 'offline', options: MODES }), F('location', 'Lokasi'), F('online_url', 'Tautan daring (Zoom/Meet)', 'url'),
    F('organizer', 'Penyelenggara / penanggung jawab'), F('unit_id', 'Unit terkait', 'fk', UNIT),
    F('description_id', 'Deskripsi (ID)', 'html'), F('description_en', 'Deskripsi (EN)', 'html'), F('image', 'Gambar / poster', 'image'),
    F('registration_open', 'Buka pendaftaran peserta di situs', 'checkbox'), F('quota', 'Kuota peserta (kosong = tanpa batas)', 'number'),
    F('doc_url', 'Tautan materi / dokumentasi', 'url'), F('recording_url', 'Tautan rekaman (YouTube)', 'url'), PUB],
  before: (v, { errors }) => { if (v.start_at && v.end_at && v.end_at < v.start_at) errors.push('Waktu selesai tidak boleh sebelum waktu mulai.'); if (v.quota !== null && v.quota !== undefined && v.quota < 0) errors.push('Kuota tidak boleh negatif.'); },
};
R.event_registrations = {
  group: 'Kegiatan', label: 'Peserta Kegiatan', singular: 'Peserta', table: 'event_registrations', noCreate: true, from: 'event_registrations t JOIN events e ON e.id = t.event_id', select: 't.*, e.title_id AS event_title',
  orderBy: 't.created_at DESC', search: ['t.name', 't.email', 't.reg_code', 'e.title_id'],
  list: [C('reg_code', 'Kode', 'code'), C('name', 'Nama'), C('email', 'Email'), C('event_title', 'Kegiatan', 'trunc'), C('status', 'Status', 'badge'), C('created_at', 'Daftar', 'datetime')],
  filters: [{ name: 'status', label: 'Status', options: [['terdaftar', 'Terdaftar'], ['hadir', 'Hadir'], ['batal', 'Batal']] }],
  fields: [F('status', 'Status', 'select', { required: true, options: [['terdaftar', 'Terdaftar'], ['hadir', 'Hadir'], ['batal', 'Batal']] })],
  showReadonly: ['event_title', 'name', 'email', 'phone', 'affiliation'],
};
R.news = {
  group: 'Kegiatan', label: 'Berita & Pengumuman', singular: 'Berita', table: 'news', orderBy: 't.pinned DESC, t.published_at DESC', search: ['t.title_id', 't.title_en'],
  list: [C('title_id', 'Judul', 'trunc'), C('kind', 'Jenis', 'badge'), C('published_at', 'Tanggal', 'datetime'), C('pinned', 'Disematkan', 'bool'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'kind', label: 'Jenis', options: [['berita', 'Berita'], ['pengumuman', 'Pengumuman']] }],
  fields: [F('kind', 'Jenis', 'select', { required: true, default: 'berita', options: [['berita', 'Berita'], ['pengumuman', 'Pengumuman']] }), F('title_id', 'Judul (ID)', 'text', { required: true }), F('title_en', 'Judul (EN)'),
    F('slug', 'Alamat (slug)', 'slug', { from: 'title_id' }), F('summary_id', 'Ringkasan (ID)', 'textarea', { rows: 2 }), F('summary_en', 'Ringkasan (EN)', 'textarea', { rows: 2 }),
    F('body_id', 'Isi (ID)', 'html'), F('body_en', 'Isi (EN)', 'html'), F('image', 'Gambar', 'image'), F('published_at', 'Tanggal terbit', 'datetime', { required: true }),
    F('pinned', 'Sematkan di beranda', 'checkbox'), PUB],
  prefill: () => ({ published_at: new Date() }),
};
R.benchmarks = {
  group: 'Kegiatan', label: 'Benchmarking', singular: 'Benchmarking', table: 'benchmarks', orderBy: 't.held_on DESC NULLS LAST, t.id DESC', search: ['t.partner', 't.topic_id'],
  list: [C('partner', 'Mitra / institusi'), C('scope', 'Cakupan', 'badge'), C('country', 'Negara'), C('held_on', 'Tanggal', 'date'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'scope', label: 'Cakupan', options: [['nasional', 'Nasional'], ['internasional', 'Internasional']] }],
  fields: [F('scope', 'Cakupan', 'select', { required: true, default: 'nasional', options: [['nasional', 'Nasional'], ['internasional', 'Internasional']] }), F('partner', 'Institusi tujuan', 'text', { required: true }), F('country', 'Negara'), F('held_on', 'Tanggal', 'date'),
    F('topic_id', 'Topik (ID)', 'text', { required: true }), F('topic_en', 'Topik (EN)'), F('outcome_id', 'Hasil / tindak lanjut (ID)', 'textarea', { rows: 3 }), F('outcome_en', 'Hasil / tindak lanjut (EN)', 'textarea', { rows: 3 }),
    F('doc_url', 'Tautan laporan', 'url'), F('image', 'Foto', 'image'), PUB],
};
R.gallery_items = {
  group: 'Kegiatan', label: 'Galeri Dokumentasi', singular: 'Item galeri', table: 'gallery_items', orderBy: 't.taken_on DESC NULLS LAST, t.sort, t.id DESC', search: ['t.title_id', 't.album'],
  list: [C('title_id', 'Judul', 'trunc'), C('album', 'Album'), C('taken_on', 'Tanggal', 'date'), C('published', 'Tampil', 'bool')],
  fields: [F('album', 'Album', 'text', { list: ['AMI', 'Workshop', 'Benchmarking', 'Sosialisasi', 'Akreditasi'] }), F('title_id', 'Keterangan (ID)', 'text', { required: true }), F('title_en', 'Keterangan (EN)'), F('image', 'Foto', 'image'),
    F('video_url', 'Tautan video YouTube', 'url'), F('event_id', 'Kegiatan terkait', 'fk', { type: 'fk', ref: { table: 'events', label: 'title_id', order: 'start_at DESC' } }), F('taken_on', 'Tanggal pengambilan', 'date'), SORT, PUB],
  before: (v, { existing, errors }) => { const hasImg = v.image !== undefined ? !!v.image : !!(existing && existing.image); if (!hasImg && !v.video_url) errors.push('Unggah foto atau isi tautan video.'); },
};

// ---------------------------------------------------------------- LAYANAN
R.service_requests = {
  group: 'Layanan & Pengaduan', label: 'Permohonan Layanan', singular: 'Permohonan', table: 'service_requests', noCreate: true, from: 'service_requests t LEFT JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_name',
  orderBy: `CASE t.status WHEN 'baru' THEN 0 WHEN 'diproses' THEN 1 ELSE 2 END, t.created_at DESC`, search: ['t.code', 't.name', 't.subject', 't.email'],
  list: [C('code', 'Kode', 'code'), C('kind', 'Jenis', 'badge'), C('subject', 'Perihal', 'trunc'), C('name', 'Pemohon'), C('unit_name', 'Unit'), C('status', 'Status', 'badge'), C('created_at', 'Masuk', 'datetime')],
  filters: [{ name: 'status', label: 'Status', options: REQ_STATUS }, { name: 'kind', label: 'Jenis', options: [['pendampingan_akreditasi', 'Pendampingan akreditasi'], ['pendampingan_audit', 'Pendampingan audit'], ['validasi_dokumen', 'Validasi dokumen'], ['surat_keterangan_mutu', 'Surat keterangan mutu']] }],
  fields: [F('status', 'Status', 'select', { required: true, options: REQ_STATUS }), F('reply', 'Balasan KPMAI (tampil ke pemohon lewat kode permohonan)', 'textarea', { rows: 4 })],
  before: (v, { req }) => { now(v); v.handled_by = req.user.id; },
  showReadonly: ['kind', 'name', 'email', 'phone', 'unit_name', 'subject', 'details', 'preferred_date'],
};
R.satisfaction_responses = {
  group: 'Layanan & Pengaduan', label: 'Hasil Survei Kepuasan', singular: 'Tanggapan', table: 'satisfaction_responses', noCreate: true, orderBy: 't.created_at DESC', search: ['t.comment'],
  list: [C('created_at', 'Waktu', 'datetime'), C('respondent', 'Responden', 'badge'), C('service', 'Layanan', 'badge'), C('speed', 'Kecepatan'), C('clarity', 'Kejelasan'), C('friendliness', 'Keramahan'), C('usefulness', 'Manfaat'), C('comment', 'Komentar', 'trunc')],
  filters: [{ name: 'service', label: 'Layanan', options: [['pendampingan', 'Pendampingan'], ['validasi', 'Validasi dokumen'], ['ami', 'Audit mutu internal'], ['dokumen', 'Layanan dokumen'], ['umum', 'Layanan umum']] }],
  fields: [F('comment', 'Komentar (moderasi: ubah/hapus bila memuat data pribadi)', 'textarea', { rows: 3 })],
};
R.whistle_reports = {
  group: 'Layanan & Pengaduan', label: 'Laporan Whistleblowing (khusus Admin)', singular: 'Laporan', table: 'whistle_reports', noCreate: true, roles: ['admin'], from: 'whistle_reports t LEFT JOIN units u ON u.id = t.unit_id', select: 't.*, COALESCE(u.code, u.name_id) AS unit_name',
  orderBy: `CASE t.status WHEN 'diterima' THEN 0 WHEN 'verifikasi' THEN 1 WHEN 'ditindaklanjuti' THEN 2 ELSE 3 END, t.created_at DESC`, search: ['t.code', 't.description'],
  list: [C('code', 'Kode', 'code'), C('category', 'Kategori', 'badge'), C('unit_name', 'Unit terkait'), C('status', 'Status', 'badge'), C('created_at', 'Masuk', 'datetime')],
  filters: [{ name: 'status', label: 'Status', options: [['diterima', 'Diterima'], ['verifikasi', 'Dalam verifikasi'], ['ditindaklanjuti', 'Ditindaklanjuti'], ['selesai', 'Selesai'], ['ditutup', 'Ditutup']] }],
  fields: [F('status', 'Status', 'select', { required: true, options: [['diterima', 'Diterima'], ['verifikasi', 'Dalam verifikasi'], ['ditindaklanjuti', 'Ditindaklanjuti'], ['selesai', 'Selesai'], ['ditutup', 'Ditutup']] }),
    F('handling_note', 'Catatan penanganan (INTERNAL, tidak tampil ke pelapor)', 'textarea', { rows: 4 }), F('public_reply', 'Tanggapan untuk pelapor (tampil lewat kode laporan)', 'textarea', { rows: 3 })],
  before: (v) => now(v),
  showReadonly: ['category', 'unit_name', 'occurred_on', 'description', 'evidence_url', 'reporter_name', 'reporter_contact'],
};
R.faqs = {
  group: 'Layanan & Pengaduan', label: 'FAQ', singular: 'FAQ', table: 'faqs', orderBy: 't.audience, t.sort, t.id', search: ['t.q_id', 't.q_en', 't.category'],
  list: [C('q_id', 'Pertanyaan', 'trunc'), C('audience', 'Untuk', 'badge'), C('category', 'Kategori'), C('published', 'Tampil', 'bool')],
  filters: [{ name: 'audience', label: 'Untuk', options: [['umum', 'Umum'], ['auditee', 'Auditee'], ['auditor', 'Auditor'], ['akreditasi', 'Akreditasi']] }],
  fields: [F('audience', 'Untuk', 'select', { required: true, default: 'umum', options: [['umum', 'Umum'], ['auditee', 'Auditee'], ['auditor', 'Auditor'], ['akreditasi', 'Akreditasi']] }), F('category', 'Kategori'),
    F('q_id', 'Pertanyaan (ID)', 'text', { required: true }), F('q_en', 'Pertanyaan (EN)'), F('a_id', 'Jawaban (ID)', 'textarea', { required: true }), F('a_en', 'Jawaban (EN)', 'textarea'), SORT, PUB],
};

// ---------------------------------------------------------------- SISTEM
R.users = {
  group: 'Sistem', label: 'Pengguna CMS (khusus Admin)', singular: 'Pengguna', table: 'users', roles: ['admin'], protectSelf: true, orderBy: 't.role, t.name', search: ['t.name', 't.email'],
  list: [C('name', 'Nama'), C('email', 'Email'), C('role', 'Peran', 'badge'), C('active', 'Aktif', 'bool'), C('last_login', 'Login terakhir', 'datetime')],
  filters: [{ name: 'role', label: 'Peran', options: [['admin', 'Admin'], ['editor', 'Editor'], ['pimpinan', 'Pimpinan']] }],
  fields: [F('name', 'Nama', 'text', { required: true }), F('email', 'Email', 'email', { required: true }),
    F('role', 'Peran', 'select', { required: true, default: 'editor', options: [['admin', 'Admin KPMAI (semua akses)'], ['editor', 'Editor (kelola konten)'], ['pimpinan', 'Pimpinan (dasbor, baca saja)']] }),
    F('phone', 'Telepon'), F('password', 'Kata sandi', 'password', { target: 'password_hash', required: true, help: 'Minimal 8 karakter. Saat mengubah, kosongkan bila tidak diganti.' }), F('active', 'Aktif', 'checkbox', { default: true })],
  before: async (v, { req, isCreate, existing, errors }) => {
    // jangan menonaktifkan / menurunkan akun sendiri
    if (!isCreate && existing && String(existing.id) === String(req.user.id)) {
      if (v.role && v.role !== 'admin') errors.push('Anda tidak dapat menurunkan peran akun yang sedang dipakai.');
      if (v.active === false) errors.push('Anda tidak dapat menonaktifkan akun yang sedang dipakai.');
    }
  },
};

const GROUP_ORDER = ['Situs', 'Profil & Unit Kerja', 'Dokumen & SPMI', 'Audit Mutu Internal', 'Akreditasi', 'Kegiatan', 'Layanan & Pengaduan', 'Sistem'];
const menuFor = (role) => GROUP_ORDER.map((g) => ({ group: g, items: Object.entries(R).filter(([, r]) => r.group === g && (!r.roles || r.roles.includes(role))).map(([key, r]) => ({ key, label: r.label })) })).filter((g) => g.items.length);

module.exports = { resources: R, menuFor };
