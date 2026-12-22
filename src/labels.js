// Label dua bahasa untuk nilai enumerasi: lbl('rank','unggul') -> 'Unggul' / 'Excellent'
const M = {
  rank: { unggul: ['Unggul (A)', 'Excellent (A)'], baik_sekali: ['Baik Sekali (B)', 'Very Good (B)'], baik: ['Baik (C)', 'Good (C)'], sementara: ['Terakreditasi Sementara', 'Provisional'], tersertifikasi: ['Tersertifikasi', 'Certified'], proses: ['Dalam Proses', 'In Progress'] },
  scope: { institusi: ['Institusi', 'Institution'], prodi: ['Program Studi', 'Study Programme'], internasional: ['Internasional', 'International'] },
  dockind: { regulasi_internal: ['Regulasi Internal', 'Internal Regulation'], regulasi_eksternal: ['Regulasi Eksternal', 'External Regulation'], sop: ['SOP', 'SOP'], template: ['Template / Formulir', 'Template / Form'], panduan: ['Panduan Teknis', 'Technical Guide'], pedoman_ami: ['Pedoman AMI', 'AMI Guideline'], instrumen_ami: ['Instrumen AMI', 'AMI Instrument'], daftar_tilik: ['Daftar Tilik', 'Checklist'], dokumen_spmi: ['Dokumen SPMI', 'IQAS Document'], laporan_kinerja: ['Laporan Kinerja', 'Performance Report'], materi: ['Materi Desiminasi', 'Dissemination Material'], publikasi: ['Publikasi', 'Publication'], renstra: ['Renstra / Program Kerja', 'Strategic Plan / Work Programme'] },
  docstatus: { berlaku: ['Berlaku', 'In force'], arsip: ['Arsip', 'Archived'], dicabut: ['Dicabut', 'Revoked'] },
  stage: { umum: ['Umum', 'General'], penetapan: ['Penetapan', 'Establishment'], pelaksanaan: ['Pelaksanaan', 'Implementation'], evaluasi: ['Evaluasi', 'Evaluation'], pengendalian: ['Pengendalian', 'Control'], peningkatan: ['Peningkatan', 'Improvement'] },
  evt: { ami: ['Audit Mutu Internal', 'Internal Quality Audit'], workshop: ['Workshop', 'Workshop'], sosialisasi: ['Sosialisasi', 'Dissemination'], pelatihan: ['Pelatihan', 'Training'], rtm: ['Rapat Tinjauan Manajemen', 'Management Review'], benchmarking: ['Benchmarking', 'Benchmarking'], visitasi: ['Visitasi / Asesmen', 'Site Visit / Assessment'], simulasi: ['Simulasi Asesmen', 'Assessment Simulation'], rapat: ['Rapat / Koordinasi', 'Meeting / Coordination'], lainnya: ['Kegiatan lain', 'Other'] },
  mode: { offline: ['Tatap muka', 'In person'], online: ['Daring', 'Online'], hybrid: ['Hybrid', 'Hybrid'] },
  period: { rencana: ['Direncanakan', 'Planned'], berjalan: ['Berjalan', 'Ongoing'], selesai: ['Selesai', 'Completed'] },
  audit: { terjadwal: ['Terjadwal', 'Scheduled'], selesai: ['Selesai', 'Completed'], ditunda: ['Ditunda', 'Postponed'], batal: ['Dibatalkan', 'Cancelled'] },
  fcat: { observasi: ['Observasi', 'Observation'], minor: ['Ketidaksesuaian Minor', 'Minor Non-conformity'], mayor: ['Ketidaksesuaian Mayor', 'Major Non-conformity'], ofi: ['Peluang Peningkatan', 'Opportunity for Improvement'] },
  fstatus: { terbuka: ['Terbuka', 'Open'], rtl_diajukan: ['RTL diajukan', 'Action plan submitted'], terverifikasi: ['Terverifikasi', 'Verified'], ditutup: ['Ditutup', 'Closed'] },
  arole: { ketua: ['Ketua', 'Lead'], anggota: ['Anggota', 'Member'], observer: ['Pengamat', 'Observer'] },
  astatus: { aktif: ['Aktif', 'Active'], nonaktif: ['Nonaktif', 'Inactive'], pelatihan: ['Dalam pelatihan', 'In training'] },
  ukind: { fakultas: ['Fakultas', 'Faculty'], pascasarjana: ['Sekolah Pascasarjana', 'Graduate School'], lembaga: ['Lembaga', 'Institute'], biro: ['Biro', 'Bureau'], unit: ['Unit Pendukung', 'Support Unit'] },
  newstage: { usulan: ['Usulan', 'Proposal'], izin_pendirian: ['Izin pendirian', 'Establishment permit'], akreditasi_minimum: ['Akreditasi minimum', 'Minimum accreditation'], beroperasi: ['Beroperasi', 'Operating'], ditunda: ['Ditunda', 'On hold'] },
  req: { pendampingan_akreditasi: ['Pendampingan akreditasi', 'Accreditation support'], pendampingan_audit: ['Pendampingan audit', 'Audit support'], validasi_dokumen: ['Validasi dokumen', 'Document validation'], surat_keterangan_mutu: ['Surat keterangan mutu', 'Quality certificate letter'] },
  rstatus: { baru: ['Baru', 'New'], diproses: ['Diproses', 'In progress'], selesai: ['Selesai', 'Completed'], ditolak: ['Ditolak', 'Declined'] },
  wcat: { pelanggaran_mutu: ['Pelanggaran mutu', 'Quality violation'], pelanggaran_etik: ['Pelanggaran etika', 'Ethics violation'], kecurangan_dokumen: ['Kecurangan dokumen/data', 'Document/data fraud'], aspirasi: ['Aspirasi / saran', 'Aspiration / suggestion'], lainnya: ['Lainnya', 'Other'] },
  wstatus: { diterima: ['Diterima', 'Received'], verifikasi: ['Dalam verifikasi', 'Under verification'], ditindaklanjuti: ['Ditindaklanjuti', 'Being followed up'], selesai: ['Selesai', 'Resolved'], ditutup: ['Ditutup', 'Closed'] },
  resp: { dosen: ['Dosen', 'Lecturer'], tendik: ['Tenaga kependidikan', 'Staff'], mahasiswa: ['Mahasiswa', 'Student'], mitra: ['Mitra / pengguna', 'Partner / stakeholder'], lainnya: ['Lainnya', 'Other'] },
  svc: { pendampingan: ['Pendampingan', 'Support'], validasi: ['Validasi dokumen', 'Document validation'], ami: ['Audit mutu internal', 'Internal quality audit'], dokumen: ['Layanan dokumen', 'Document services'], umum: ['Layanan umum', 'General'] },
  faq: { umum: ['Umum', 'General'], auditee: ['Auditee', 'Auditee'], auditor: ['Auditor', 'Auditor'], akreditasi: ['Akreditasi', 'Accreditation'] },
  level: { D3: ['D3', 'D3'], D4: ['D4', 'D4'], S1: ['S1', 'Bachelor (S1)'], Profesi: ['Profesi', 'Professional'], S2: ['S2', 'Master (S2)'], S3: ['S3', 'Doctoral (S3)'] },
  news: { berita: ['Berita', 'News'], pengumuman: ['Pengumuman', 'Announcement'] },
};
function lbl(group, key, lang) {
  const g = M[group]; if (!g) return String(key);
  const v = g[key]; if (!v) return String(key === null || key === undefined ? '' : key);
  return lang === 'en' ? v[1] : v[0];
}
module.exports = { lbl, M };
