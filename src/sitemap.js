// Sumber tunggal struktur situs KPMAI. Dipakai untuk menu, breadcrumb, halaman hub, sitemap.xml & peta situs HTML.
// title/desc: [Indonesia, English]
const S = (path, id, en, did, den) => ({ path, title: [id, en], desc: [did, den] });
module.exports = [
  {
    path: '/profil-kpmai', title: ['Profil KPMAI', 'About KPMAI'], nav: ['Profil', 'About'],
    desc: ['Sejarah, visi misi, kebijakan mutu, struktur organisasi, program kerja, dan laporan kinerja.', 'History, vision and mission, quality policy, organisation, work programme and performance reports.'],
    children: [
      S('/profil-kpmai/sejarah-dan-dasar-pembentukan', 'Sejarah & Dasar Pembentukan', 'History & Legal Basis', 'Perjalanan dan landasan hukum pembentukan KPMAI.', 'The journey and legal basis of KPMAI.'),
      S('/profil-kpmai/visi-misi-tujuan-dan-sasaran-mutu', 'Visi, Misi, Tujuan & Sasaran Mutu', 'Vision, Mission, Goals & Quality Objectives', 'Arah dan target mutu KPMAI.', 'KPMAI direction and quality targets.'),
      S('/profil-kpmai/kebijakan-mutu-dan-maklumat-layanan', 'Kebijakan Mutu & Maklumat Layanan', 'Quality Policy & Service Pledge', 'Komitmen mutu dan janji layanan KPMAI.', 'Quality commitment and KPMAI service pledge.'),
      S('/profil-kpmai/struktur-organisasi-dan-tata-kelola', 'Struktur Organisasi & Tata Kelola', 'Organisation & Governance', 'Pimpinan, auditor, dan jejaring GJM/UPM.', 'Leadership, auditors and the GJM/UPM network.'),
      S('/profil-kpmai/program-kerja-dan-renstra-mutu', 'Program Kerja & Renstra Mutu', 'Work Programme & Quality Strategic Plan', 'Program kerja tahunan dan rencana strategis mutu.', 'Annual work programme and quality strategic plan.'),
      S('/profil-kpmai/laporan-kinerja-tahunan', 'Laporan Kinerja Tahunan KPMAI', 'KPMAI Annual Performance Reports', 'Capaian kinerja KPMAI per tahun.', 'KPMAI achievements by year.'),
    ],
  },
  {
    path: '/spmi', title: ['SPMI (PPEPP)', 'IQAS (PPEPP)'], nav: ['SPMI', 'IQAS'],
    desc: ['Sistem Penjaminan Mutu Internal: siklus Penetapan, Pelaksanaan, Evaluasi, Pengendalian, Peningkatan.', 'Internal Quality Assurance System: the Establish, Implement, Evaluate, Control, Improve cycle.'],
    children: [
      S('/spmi/gambaran-umum-dan-siklus-ppepp', 'Gambaran Umum SPMI & Siklus PPEPP', 'IQAS Overview & PPEPP Cycle', 'Cara kerja SPMI UIKA dari penetapan hingga peningkatan standar.', 'How UIKA’s IQAS works, from setting to improving standards.'),
      S('/spmi/penetapan', 'Penetapan', 'Establishment', 'Penetapan standar mutu.', 'Setting quality standards.'),
      S('/spmi/pelaksanaan', 'Pelaksanaan', 'Implementation', 'Pelaksanaan standar dalam kegiatan tridharma.', 'Implementing standards in academic activities.'),
      S('/spmi/evaluasi', 'Evaluasi', 'Evaluation', 'Evaluasi pelaksanaan standar, termasuk AMI.', 'Evaluating standard implementation, including internal audits.'),
      S('/spmi/pengendalian', 'Pengendalian (Tindakan Korektif & RTM)', 'Control (Corrective Action & Management Review)', 'Tindakan korektif dan Rapat Tinjauan Manajemen.', 'Corrective action and management review meetings.'),
      S('/spmi/peningkatan', 'Peningkatan', 'Improvement', 'Peningkatan standar secara berkelanjutan.', 'Continuous improvement of standards.'),
      S('/spmi/dokumen-pendukung-spmi', 'Dokumen Pendukung SPMI', 'IQAS Supporting Documents', 'Seluruh dokumen pendukung SPMI per tahap PPEPP.', 'All IQAS supporting documents by PPEPP stage.'),
    ],
  },
  {
    path: '/audit-mutu-internal', title: ['Audit Mutu Internal (AMI)', 'Internal Quality Audit (AMI)'], nav: ['Audit (AMI)', 'Audit (AMI)'],
    desc: ['Pedoman, jadwal, instrumen, auditor, temuan, dan panduan portal AMI.', 'Guidelines, schedules, instruments, auditors, findings and AMI portal guide.'],
    children: [
      S('/audit-mutu-internal/pedoman-dan-siklus-ami', 'Pedoman & Siklus AMI', 'AMI Guidelines & Cycle', 'Tahapan AMI dari perencanaan hingga verifikasi tindak lanjut.', 'AMI stages from planning to follow-up verification.'),
      S('/audit-mutu-internal/jadwal-dan-ruang-lingkup-audit', 'Jadwal & Ruang Lingkup Audit per Periode', 'Audit Schedule & Scope by Period', 'Periode AMI, auditee, tanggal, dan ruang lingkup.', 'AMI periods, auditees, dates and scope.'),
      S('/audit-mutu-internal/instrumen-dan-daftar-tilik', 'Instrumen & Daftar Tilik', 'Instruments & Checklists', 'Instrumen dan daftar tilik untuk auditor dan auditee.', 'Instruments and checklists for auditors and auditees.'),
      S('/audit-mutu-internal/tim-auditor-internal', 'Tim Auditor Internal (Sertifikasi, Penugasan, Kode Etik)', 'Internal Auditor Team (Certification, Assignments, Code of Ethics)', 'Daftar auditor, sertifikasi, penugasan, dan kode etik.', 'Auditor list, certification, assignments and code of ethics.'),
      S('/audit-mutu-internal/temuan-rtl-dan-verifikasi', 'Temuan, RTL & Verifikasi', 'Findings, Action Plans & Verification', 'Ringkasan temuan dan status tindak lanjut.', 'Findings summary and follow-up status.'),
      S('/audit-mutu-internal/portal-dan-panduan-ami', 'Portal/Panduan AMI (Login Auditor & Auditee)', 'AMI Portal & Guide (Auditor & Auditee Login)', 'Cara masuk dan memakai portal AMI.', 'How to sign in and use the AMI portal.'),
    ],
  },
  {
    path: '/akreditasi-dan-prodi-baru', title: ['Akreditasi & Prodi Baru', 'Accreditation & New Programmes'], nav: ['Akreditasi', 'Accreditation'],
    desc: ['Status akreditasi nasional dan internasional, cakupan LAM, prodi baru, dan arsip SK.', 'National and international accreditation status, LAM coverage, new programmes and SK archive.'],
    children: [
      S('/akreditasi-dan-prodi-baru/status-akreditasi-nasional', 'Status Akreditasi Nasional (BAN-PT & LAM)', 'National Accreditation Status (BAN-PT & LAM)', 'Peringkat akreditasi institusi dan program studi.', 'Institutional and programme accreditation ratings.'),
      S('/akreditasi-dan-prodi-baru/status-akreditasi-internasional', 'Status Akreditasi Internasional', 'International Accreditation Status', 'Akreditasi dan sertifikasi internasional.', 'International accreditations and certifications.'),
      S('/akreditasi-dan-prodi-baru/cakupan-lam-per-prodi', 'Cakupan LAM per Prodi', 'LAM Coverage by Programme', 'Lembaga akreditasi yang menaungi tiap program studi.', 'The accrediting body for each study programme.'),
      S('/akreditasi-dan-prodi-baru/pembukaan-dan-akreditasi-prodi-baru', 'Pembukaan & Akreditasi Minimum Prodi Baru', 'New Programme Opening & Minimum Accreditation', 'Tahapan prodi baru hingga akreditasi minimum.', 'New programme stages up to minimum accreditation.'),
      S('/akreditasi-dan-prodi-baru/pendampingan-lkps-led-dan-simulasi-asesmen', 'Pendampingan LKPS/LED & Simulasi Asesmen', 'LKPS/LED Support & Assessment Simulation', 'Pendampingan penyusunan borang dan simulasi asesmen.', 'Support for preparing accreditation reports and assessment simulations.'),
      S('/akreditasi-dan-prodi-baru/arsip-sertifikat-dan-sk-akreditasi', 'Arsip Sertifikat & SK Akreditasi (Terverifikasi)', 'Accreditation Certificate & SK Archive (Verified)', 'Berkas sertifikat dan SK yang telah diverifikasi.', 'Verified certificate and SK files.'),
    ],
  },
  {
    path: '/dokumen-peraturan-dan-sop', title: ['Dokumen, Peraturan & SOP', 'Documents, Regulations & SOPs'], nav: ['Dokumen & SOP', 'Docs & SOPs'],
    desc: ['Repositori regulasi internal dan eksternal, SOP per unit, serta template dan panduan teknis.', 'Repository of internal and external regulations, SOPs per unit, templates and technical guides.'],
    children: [
      S('/dokumen-peraturan-dan-sop/regulasi-internal', 'Regulasi Internal', 'Internal Regulations', 'Peraturan, keputusan, dan standar UIKA.', 'UIKA regulations, decrees and standards.'),
      S('/dokumen-peraturan-dan-sop/regulasi-eksternal', 'Regulasi Eksternal', 'External Regulations', 'Peraturan pemerintah dan lembaga akreditasi.', 'Government and accreditation body regulations.'),
      S('/dokumen-peraturan-dan-sop/sop-per-unit', 'SOP Terindeks per Unit', 'SOPs Indexed by Unit', 'Prosedur operasional baku per unit kerja.', 'Standard operating procedures by unit.'),
      S('/dokumen-peraturan-dan-sop/template-formulir-dan-panduan-teknis', 'Template, Formulir & Panduan Teknis', 'Templates, Forms & Technical Guides', 'Formulir dan panduan yang dapat diunduh.', 'Downloadable forms and guides.'),
      S('/dokumen-peraturan-dan-sop/pencarian-dokumen', 'Pusat Pencarian & Filter Dokumen', 'Document Search & Filter Centre', 'Cari berdasarkan nomor SK, tahun, dan status berlaku/arsip.', 'Search by SK number, year and in-force/archived status.'),
    ],
  },
  {
    path: '/area-kerja-dan-unit-mutu', title: ['Area Kerja & Unit Mutu', 'Quality Units & Work Areas'], nav: ['Unit Mutu', 'Quality Units'],
    desc: ['Fakultas, program studi, lembaga, biro, serta direktori GJM/UPM dan PIC.', 'Faculties, study programmes, institutes, bureaus and the GJM/UPM and PIC directory.'],
    children: [
      S('/area-kerja-dan-unit-mutu/fakultas-dan-pascasarjana', 'Fakultas & Sekolah Pascasarjana', 'Faculties & Graduate School', 'Fakultas dan Sekolah Pascasarjana UIKA.', 'UIKA faculties and Graduate School.'),
      S('/area-kerja-dan-unit-mutu/program-studi', 'Program Studi (Sarjana, Vokasi, Profesi)', 'Study Programmes (Undergraduate, Vocational, Professional)', 'Program studi menurut jenjang beserta status akreditasinya.', 'Study programmes by level with accreditation status.'),
      S('/area-kerja-dan-unit-mutu/lembaga-biro-dan-unit-pendukung', 'Lembaga & Biro/Unit Pendukung', 'Institutes & Support Bureaus/Units', 'Lembaga, biro, dan unit pendukung.', 'Institutes, bureaus and support units.'),
      S('/area-kerja-dan-unit-mutu/gjm-upm-dan-direktori-pic', 'GJM/UPM & Direktori PIC', 'GJM/UPM & PIC Directory', 'Kontak Gugus Jaminan Mutu, Unit Penjaminan Mutu, dan PIC.', 'Contacts of quality assurance groups, units and PICs.'),
    ],
  },
  {
    path: '/kegiatan-desiminasi-dan-benchmarking', title: ['Kegiatan, Desiminasi & Benchmarking', 'Activities, Dissemination & Benchmarking'], nav: ['Kegiatan', 'Activities'],
    desc: ['Kalender kegiatan, berita, workshop, publikasi, benchmarking, dan galeri.', 'Activity calendar, news, workshops, publications, benchmarking and gallery.'],
    children: [
      S('/kegiatan-desiminasi-dan-benchmarking/kalender-kegiatan', 'Kalender Kegiatan', 'Activity Calendar', 'Jadwal kegiatan KPMAI dalam tampilan kalender bulanan dan daftar.', 'KPMAI activity schedule in monthly calendar and list views.'),
      S('/kegiatan-desiminasi-dan-benchmarking/berita-dan-agenda-kegiatan', 'Berita & Agenda Kegiatan KPMA', 'News & Activity Agenda', 'Berita terbaru dan agenda mendatang.', 'Latest news and upcoming agenda.'),
      S('/kegiatan-desiminasi-dan-benchmarking/workshop-sosialisasi-dan-pelatihan', 'Workshop, Sosialisasi & Pelatihan', 'Workshops, Dissemination & Training', 'Kegiatan peningkatan kapasitas dan pendaftarannya.', 'Capacity-building activities and registration.'),
      S('/kegiatan-desiminasi-dan-benchmarking/publikasi-dan-materi-desiminasi', 'Publikasi & Materi Desiminasi', 'Publications & Dissemination Materials', 'Materi paparan dan publikasi mutu.', 'Presentation materials and quality publications.'),
      S('/kegiatan-desiminasi-dan-benchmarking/benchmarking-nasional-dan-internasional', 'Benchmarking Nasional & Internasional', 'National & International Benchmarking', 'Studi banding dan hasilnya.', 'Benchmarking visits and their outcomes.'),
      S('/kegiatan-desiminasi-dan-benchmarking/galeri-dokumentasi', 'Galeri Dokumentasi', 'Documentation Gallery', 'Foto dan video kegiatan.', 'Photos and videos of activities.'),
    ],
  },
  {
    path: '/layanan-dan-pengaduan', title: ['Layanan & Pengaduan', 'Services & Complaints'], nav: ['Layanan', 'Services'],
    desc: ['Layanan mandiri: pendampingan, validasi dokumen, survei kepuasan, dan whistleblowing.', 'Self-service: support requests, document validation, satisfaction survey and whistleblowing.'],
    children: [
      S('/layanan-dan-pengaduan/permohonan-pendampingan', 'Permohonan Pendampingan Akreditasi/Audit', 'Accreditation/Audit Support Request', 'Ajukan pendampingan untuk akreditasi atau audit.', 'Request support for accreditation or audits.'),
      S('/layanan-dan-pengaduan/validasi-dokumen-dan-surat-keterangan-mutu', 'Permintaan Validasi Dokumen/Surat Keterangan Mutu', 'Document Validation / Quality Certificate Request', 'Ajukan validasi dokumen atau surat keterangan mutu.', 'Request document validation or a quality certificate letter.'),
      S('/layanan-dan-pengaduan/survei-kepuasan-layanan', 'Survei Kepuasan Layanan KPMAI', 'KPMAI Service Satisfaction Survey', 'Nilai layanan KPMAI untuk perbaikan berkelanjutan.', 'Rate KPMAI services to help us improve.'),
      S('/layanan-dan-pengaduan/aspirasi-dan-whistleblowing', 'Kanal Aspirasi & Pelaporan Pelanggaran Mutu/Etika (Whistleblowing)', 'Aspiration Channel & Quality/Ethics Violation Reporting (Whistleblowing)', 'Sampaikan aspirasi atau laporkan pelanggaran, boleh anonim.', 'Submit aspirations or report violations, anonymously if you wish.'),
      S('/layanan-dan-pengaduan/faq-dan-panduan', 'FAQ & Panduan', 'FAQ & Guides', 'Pertanyaan yang sering diajukan.', 'Frequently asked questions.'),
    ],
  },
  {
    path: '/kontak-dan-utilitas', title: ['Kontak & Utilitas', 'Contact & Utilities'], nav: ['Kontak', 'Contact'],
    desc: ['Kontak resmi KPMAI dan peta situs.', 'Official KPMAI contacts and site map.'],
    children: [
      S('/kontak-dan-utilitas/kontak-resmi', 'Kontak Resmi (Email, Telepon/WA, Jam Layanan, Lokasi/Peta)', 'Official Contact (Email, Phone/WhatsApp, Service Hours, Location/Map)', 'Hubungi KPMAI.', 'Get in touch with KPMAI.'),
      S('/kontak-dan-utilitas/peta-situs', 'Peta Situs (HTML Sitemap)', 'Site Map (HTML Sitemap)', 'Seluruh halaman situs KPMAI.', 'All pages of the KPMAI website.'),
    ],
  },
];
