// Seed dasar (konten referensi) + opsional data contoh (--demo).
// SEMUA isi di sini adalah CONTOH — ganti lewat CMS Admin sebelum situs dipublikasikan.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool, query, one } = require('../src/db');
const sitemap = require('../src/sitemap');

const DEMO = process.argv.includes('--demo');
const setting = (key, id, en) => query(`INSERT INTO settings (key, value_id, value_en) VALUES ($1,$2,$3) ON CONFLICT (key) DO NOTHING`, [key, id, en === undefined ? id : en]);
const randomPassword = () => crypto.randomBytes(9).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 12) + '#7';

const BODY = {
  'profil-kpmai/sejarah-dan-dasar-pembentukan': ['<p>Komisi Penjaminan Mutu dan Akreditasi Internal (KPMAI) dibentuk untuk mengoordinasikan Sistem Penjaminan Mutu Internal (SPMI) dan kesiapan akreditasi di lingkungan Universitas Ibn Khaldun Bogor.</p><p><em>Catatan: teks ini contoh. Isi tahun pembentukan, nomor SK rektor, dan dasar hukum melalui CMS.</em></p>', '<p>The Internal Quality Assurance and Accreditation Commission (KPMAI) coordinates the Internal Quality Assurance System (IQAS) and accreditation readiness at Ibn Khaldun University Bogor.</p><p><em>Note: sample text. Fill in the founding year, rector decree number and legal basis via the CMS.</em></p>'],
  'profil-kpmai/visi-misi-tujuan-dan-sasaran-mutu': ['<h3>Visi</h3><p>Menjadi pengelola mutu dan akreditasi yang andal, transparan, dan berkelanjutan bagi UIKA.</p><h3>Misi</h3><ul><li>Menjalankan siklus SPMI (PPEPP) secara konsisten.</li><li>Melaksanakan Audit Mutu Internal yang objektif dan terdokumentasi.</li><li>Mendampingi prodi dan unit dalam akreditasi nasional dan internasional.</li><li>Menyediakan repositori dokumen mutu yang mudah diakses.</li></ul><p><em>Contoh — sesuaikan dengan dokumen resmi.</em></p>', '<h3>Vision</h3><p>To be a reliable, transparent and sustainable quality and accreditation steward for UIKA.</p><h3>Mission</h3><ul><li>Run the IQAS (PPEPP) cycle consistently.</li><li>Conduct objective, documented internal quality audits.</li><li>Support programmes and units in national and international accreditation.</li><li>Provide an accessible quality-document repository.</li></ul><p><em>Sample — align with official documents.</em></p>'],
  'profil-kpmai/kebijakan-mutu-dan-maklumat-layanan': ['<p>KPMAI berkomitmen memberikan layanan yang tepat waktu, jelas, dan tidak memungut biaya. Permohonan dijawab paling lambat 3 hari kerja; pendampingan dijadwalkan sesuai kesepakatan.</p><p><em>Contoh maklumat layanan — ganti dengan teks resmi.</em></p>', '<p>KPMAI is committed to timely, clear and free-of-charge service. Requests are answered within 3 working days; support is scheduled by agreement.</p><p><em>Sample service pledge — replace with the official text.</em></p>'],
  'spmi/gambaran-umum-dan-siklus-ppepp': ['<p>SPMI UIKA mengikuti siklus <strong>PPEPP</strong>: Penetapan, Pelaksanaan, Evaluasi, Pengendalian, dan Peningkatan standar pendidikan tinggi. Setiap tahap memiliki dokumen pendukung yang dapat dilihat pada halaman tahap masing-masing.</p>', '<p>UIKA\'s IQAS follows the <strong>PPEPP</strong> cycle: Establishment, Implementation, Evaluation, Control and Improvement of higher-education standards. Each stage has supporting documents on its own page.</p>'],
  'audit-mutu-internal/pedoman-dan-siklus-ami': ['<p>Audit Mutu Internal (AMI) dilaksanakan setiap periode oleh auditor tersertifikasi terhadap prodi dan unit. Tahapannya: perencanaan, desk evaluation, audit lapangan, pelaporan, serta Rencana Tindak Lanjut (RTL) dan verifikasi.</p>', '<p>Internal Quality Audits (AMI) are carried out each period by certified auditors on programmes and units: planning, desk evaluation, field audit, reporting, then action plans (RTL) and verification.</p>'],
  'audit-mutu-internal/tim-auditor-internal': ['<p>Auditor internal wajib memiliki sertifikat auditor yang masih berlaku. <strong>Kode etik:</strong> independen, objektif, menjaga kerahasiaan, tidak mengaudit unit asal sendiri, dan melaporkan apa adanya.</p>', '<p>Internal auditors must hold a valid auditor certificate. <strong>Code of ethics:</strong> independent, objective, confidential, never auditing their own home unit, and reporting findings as they are.</p>'],
  'audit-mutu-internal/portal-dan-panduan-ami': ['<p>Seluruh proses pengisian instrumen, unggah bukti, dan tanggapan temuan dilakukan pada portal AMI (sistem SISTER/SIM Mutu). Halaman ini memuat panduan singkat untuk auditor dan auditee.</p>', '<p>Instrument filling, evidence upload and finding responses take place in the AMI portal (SISTER/SIM Mutu). This page gives a short guide for auditors and auditees.</p>'],
  'akreditasi-dan-prodi-baru/status-akreditasi-nasional': ['<p>Data dibawah merupakan ringkasan status akreditasi. Dasar resminya adalah SK dan sertifikat pada arsip terverifikasi.</p>', '<p>The data below summarises accreditation status. The official basis is the SK and certificates in the verified archive.</p>'],
  'akreditasi-dan-prodi-baru/pendampingan-lkps-led-dan-simulasi-asesmen': ['<p>KPMAI mendampingi penyusunan LKPS dan LED, telaah data, serta simulasi asesmen lapangan sebelum visitasi. Ajukan permohonan pendampingan melalui layanan mandiri.</p>', '<p>KPMAI supports the preparation of LKPS and LED, data review and mock site assessments before visitation. Submit a support request through the self-service page.</p>'],
  'akreditasi-dan-prodi-baru/arsip-sertifikat-dan-sk-akreditasi': ['<p>Arsip memuat berkas SK dan sertifikat yang sudah diverifikasi oleh KPMAI.</p>', '<p>The archive holds SK and certificate files that KPMAI has verified.</p>'],
  'layanan-dan-pengaduan/permohonan-pendampingan': ['<p>Gunakan formulir berikut untuk meminta pendampingan akreditasi atau audit. Kami menghubungi Anda melalui email dan Anda dapat melacak status dengan kode permohonan.</p>', '<p>Use the form below to request accreditation or audit support. We will reply by email and you can track the status with your request code.</p>'],
  'layanan-dan-pengaduan/validasi-dokumen-dan-surat-keterangan-mutu': ['<p>Ajukan validasi dokumen mutu atau Surat Keterangan Mutu (misalnya status akreditasi untuk keperluan beasiswa atau kerja sama). Lampirkan uraian kebutuhan secara jelas.</p>', '<p>Request validation of quality documents or a Quality Certificate (e.g. accreditation status for scholarships or partnerships). Describe your need clearly.</p>'],
  'layanan-dan-pengaduan/survei-kepuasan-layanan': ['<p>Penilaian Anda membantu KPMAI memperbaiki layanan. Survei bersifat anonim.</p>', '<p>Your rating helps KPMAI improve its services. The survey is anonymous.</p>'],
  'layanan-dan-pengaduan/aspirasi-dan-whistleblowing': ['<p>Sampaikan aspirasi atau laporkan dugaan pelanggaran mutu dan etika. Pelapor dilindungi dan boleh anonim.</p>', '<p>Share aspirations or report suspected quality and ethics violations. Reporters are protected and may remain anonymous.</p>'],
  'kontak-dan-utilitas/kontak-resmi': ['<p>Hubungi KPMAI pada jam layanan melalui kanal berikut.</p>', '<p>Contact KPMAI during service hours through the channels below.</p>'],
};

const UNITS = [
  ['fakultas', 'FAI', 'Fakultas Agama Islam', 'Faculty of Islamic Studies', [['Pendidikan Agama Islam', 'S1', null], ['Hukum Ekonomi Syariah', 'S1', null], ['Komunikasi dan Penyiaran Islam', 'S1', null]]],
  ['fakultas', 'FKIP', 'Fakultas Keguruan dan Ilmu Pendidikan', 'Faculty of Teacher Training and Education', [['Pendidikan Guru Sekolah Dasar', 'S1', 'LAMDIK'], ['Pendidikan Bahasa Inggris', 'S1', 'LAMDIK']]],
  ['fakultas', 'FEB', 'Fakultas Ekonomi dan Bisnis', 'Faculty of Economics and Business', [['Manajemen', 'S1', 'LAMEMBA'], ['Akuntansi', 'S1', 'LAMEMBA'], ['Ekonomi Syariah', 'S1', 'LAMEMBA']]],
  ['fakultas', 'FH', 'Fakultas Hukum', 'Faculty of Law', [['Ilmu Hukum', 'S1', null]]],
  ['fakultas', 'FISIP', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'Faculty of Social and Political Sciences', [['Ilmu Komunikasi', 'S1', null], ['Ilmu Pemerintahan', 'S1', null]]],
  ['fakultas', 'FT', 'Fakultas Teknik', 'Faculty of Engineering', [['Teknik Informatika', 'S1', 'LAMINFOKOM'], ['Teknik Sipil', 'S1', 'LAM-TEKNIK'], ['Teknik Industri', 'S1', 'LAM-TEKNIK']]],
  ['fakultas', 'FIKES', 'Fakultas Ilmu Kesehatan', 'Faculty of Health Sciences', [['Keperawatan', 'S1', 'LAMPTKes'], ['Kesehatan Masyarakat', 'S1', 'LAMPTKes']]],
  ['pascasarjana', 'SPs', 'Sekolah Pascasarjana', 'Graduate School', [['Teknologi Pendidikan', 'S2', 'LAMDIK'], ['Manajemen', 'S2', 'LAMEMBA']]],
  ['lembaga', 'LPPM', 'Lembaga Penelitian dan Pengabdian kepada Masyarakat', 'Institute for Research and Community Service', []],
  ['biro', 'BAAK', 'Biro Administrasi Akademik dan Kemahasiswaan', 'Academic and Student Affairs Bureau', []],
  ['unit', 'PUSTIK', 'Pusat Teknologi Informasi dan Komunikasi', 'Information and Communication Technology Centre', []],
  ['unit', 'UCC', 'Unit Career Center', 'Career Center Unit', []],
  ['unit', 'UPB', 'Unit Pelayanan Bahasa', 'Language Service Unit', []],
];

async function baseSeed() {
  await setting('site_short', 'KPMAI UIKA', 'KPMAI UIKA');
  await setting('site_tagline', 'Komisi Penjaminan Mutu & Akreditasi Internal', 'Internal Quality Assurance & Accreditation Commission');
  await setting('hero_title', 'KPMAI UIKA', 'KPMAI UIKA');
  await setting('hero_subtitle', 'Mutu yang terukur, akreditasi yang terkawal: pusat informasi SPMI, audit mutu internal, akreditasi, dan dokumen mutu Universitas Ibn Khaldun Bogor.', 'Measurable quality, guided accreditation: the hub for IQAS, internal quality audits, accreditation and quality documents at Ibn Khaldun University Bogor.');
  await setting('exec_summary', 'Ringkasan ini adalah contoh. Isi dengan capaian mutu terkini: persentase prodi unggul/baik sekali, cakupan AMI, kesiapan akreditasi, dan fokus program tahun berjalan.', 'This summary is a sample. Fill in current quality achievements: share of excellent/very good programmes, AMI coverage, accreditation readiness and this year\'s focus.');
  await setting('address', 'Kampus UIKA, Jl. KH. Sholeh Iskandar Km. 2, Kedung Badak, Tanah Sareal, Kota Bogor 16162', 'UIKA Campus, Jl. KH. Sholeh Iskandar Km. 2, Kedung Badak, Tanah Sareal, Bogor 16162');
  await setting('email', 'kpmai@uika-bogor.ac.id');
  await setting('phone', '+62 251 8356884');
  await setting('whatsapp', '');
  await setting('hours', 'Senin–Jumat 08.00–16.00 WIB', 'Monday–Friday 08:00–16:00 WIB');
  await setting('footer_about', 'KPMAI mengoordinasikan SPMI, audit mutu internal, dan akreditasi di Universitas Ibn Khaldun Bogor.', 'KPMAI coordinates the IQAS, internal quality audits and accreditation at Ibn Khaldun University Bogor.');
  await setting('ami_portal_url', '');
  await setting('map_embed', '');
  await setting('map_link', '');

  let order = 0;
  for (const [kind, code, id, en, prodis] of UNITS) {
    let u = await one('SELECT id FROM units WHERE code = $1', [code]);
    if (!u) u = await one(`INSERT INTO units (kind, code, name_id, name_en, sort, auditable) VALUES ($1,$2,$3,$4,$5,true) RETURNING id`, [kind, code, id, en, ++order]);
    for (const [name, level, acc] of prodis) {
      await query(`INSERT INTO prodi (unit_id, name, level, accreditor) VALUES ($1,$2,$3,$4) ON CONFLICT (unit_id, name, level) DO NOTHING`, [u.id, name, level, acc || 'BAN-PT']);
    }
  }

  const links = [
    ['akses_cepat', 'Repositori Dokumen', 'Document Repository', 'Regulasi, SOP, dan template', 'Regulations, SOPs and templates', '/dokumen-peraturan-dan-sop/pencarian-dokumen', 1],
    ['akses_cepat', 'Jadwal AMI', 'AMI Schedule', 'Jadwal audit per periode', 'Audit schedule by period', '/audit-mutu-internal/jadwal-dan-ruang-lingkup-audit', 2],
    ['akses_cepat', 'Cek Status Akreditasi', 'Check Accreditation Status', 'Peringkat prodi dan institusi', 'Programme and institutional ratings', '/akreditasi-dan-prodi-baru/status-akreditasi-nasional', 3],
    ['akses_cepat', 'Pengajuan Layanan', 'Submit a Request', 'Pendampingan & validasi dokumen', 'Support & document validation', '/layanan-dan-pengaduan/permohonan-pendampingan', 4],
    ['sistem_terkait', 'SISTER / SIM Mutu', 'SISTER / Quality Information System', 'Sistem informasi mutu (isi tautan resmi)', 'Quality information system (set the official link)', '/audit-mutu-internal/portal-dan-panduan-ami', 1],
    ['sistem_terkait', 'Repositori Institusi', 'Institutional Repository', 'Karya ilmiah sivitas akademika', 'Scholarly works of the community', 'https://uika-bogor.ac.id', 2],
    ['sistem_terkait', 'Helpdesk', 'Helpdesk', 'Bantuan teknis layanan kampus', 'Technical help for campus services', '/layanan-dan-pengaduan/faq-dan-panduan', 3],
  ];
  if (!(await one('SELECT 1 FROM quick_links LIMIT 1'))) {
    for (const [grp, ti, te, di, de, url, sort] of links) await query(`INSERT INTO quick_links (grp, title_id, title_en, desc_id, desc_en, url, sort) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [grp, ti, te, di, de, url, sort]);
  }

  for (const s of sitemap) {
    for (const c of s.children) {
      const slug = c.path.slice(1); const b = BODY[slug];
      await query(`INSERT INTO pages (slug, section, title_id, title_en, summary_id, summary_en, body_id, body_en, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0) ON CONFLICT (slug) DO NOTHING`,
        [slug, s.path.slice(1), c.title[0], c.title[1], c.desc[0], c.desc[1], b ? b[0] : null, b ? b[1] : null]);
    }
  }

  if (!(await one('SELECT 1 FROM faqs LIMIT 1'))) {
    const faqs = [
      ['umum', 'Umum', 'Apa itu KPMAI?', 'What is KPMAI?', 'KPMAI adalah komisi yang mengoordinasikan SPMI, audit mutu internal, dan akreditasi di UIKA.', 'KPMAI is the commission that coordinates the IQAS, internal quality audits and accreditation at UIKA.'],
      ['umum', 'Umum', 'Bagaimana mencari dokumen SK atau SOP?', 'How do I find an SK or SOP?', 'Gunakan Pusat Pencarian Dokumen: filter berdasarkan nomor SK, tahun, jenis, unit, dan status berlaku/arsip.', 'Use the Document Search: filter by SK number, year, type, unit and in-force/archived status.'],
      ['auditee', 'AMI', 'Apa yang harus disiapkan auditee?', 'What should auditees prepare?', 'Dokumen pendukung setiap standar, ruang audit, dan narasumber. Setelah audit, ajukan RTL sebelum tenggat.', 'Supporting documents for each standard, an audit room and interviewees. After the audit, submit the action plan before the deadline.'],
      ['auditor', 'AMI', 'Bolehkah mengaudit unit asal sendiri?', 'May I audit my own home unit?', 'Tidak. Hal ini melanggar prinsip independensi dalam kode etik auditor.', 'No. This violates the independence principle of the auditor code of ethics.'],
      ['akreditasi', 'Akreditasi', 'Bagaimana meminta pendampingan akreditasi?', 'How do I request accreditation support?', 'Isi formulir Permohonan Pendampingan, lalu lacak status dengan kode permohonan dan email Anda.', 'Fill in the Support Request form, then track its status with your request code and email.'],
      ['umum', 'Pengaduan', 'Apakah laporan whistleblowing bisa anonim?', 'Can whistleblowing reports be anonymous?', 'Bisa. Simpan kode laporan untuk memantau tindak lanjut tanpa mengungkapkan identitas.', 'Yes. Keep your report code to follow up without disclosing your identity.'],
    ];
    let i = 0;
    for (const [aud, cat, qi, qe, ai, ae] of faqs) await query(`INSERT INTO faqs (audience, category, q_id, q_en, a_id, a_en, sort) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [aud, cat, qi, qe, ai, ae, ++i]);
  }
}

async function main() {
  await baseSeed();
  const email = (process.env.ADMIN_EMAIL || 'kpmai@uika-bogor.ac.id').toLowerCase();
  if (!(await one('SELECT 1 FROM users WHERE lower(email) = $1', [email]))) {
    const pw = process.env.ADMIN_PASSWORD || randomPassword();
    await query(`INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')`, ['Administrator KPMAI', email, await bcrypt.hash(pw, 11)]);
    console.log(`[seed] akun admin dibuat: ${email}${process.env.ADMIN_PASSWORD ? ' (kata sandi dari .env)' : '  kata sandi: ' + pw + '   <-- catat & ganti segera'}`);
  }
  if (DEMO) await require('./seed-demo')();
  console.log('[seed] selesai' + (DEMO ? ' (+ data contoh)' : '') + '.');
  await pool.end();
}
main().catch((e) => { console.error('[seed] gagal:', e); process.exit(1); });
