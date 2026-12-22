-- =====================================================================
-- Skema database KPMAI UIKA (Komisi Penjaminan Mutu & Akreditasi Internal) - PostgreSQL
-- Idempoten: aman dijalankan berulang kali (npm run migrate)
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','editor','pimpinan')),
  phone TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (lower(email));

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_id TEXT,
  value_en TEXT
);

-- Halaman teks (sitemap): slug = path tanpa "/" depan
CREATE TABLE IF NOT EXISTS pages (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  section TEXT,
  title_id TEXT NOT NULL,
  title_en TEXT,
  summary_id TEXT,
  summary_en TEXT,
  body_id TEXT,
  body_en TEXT,
  image TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quick_links (
  id SERIAL PRIMARY KEY,
  grp TEXT NOT NULL DEFAULT 'akses_cepat' CHECK (grp IN ('akses_cepat','sistem_terkait')),
  title_id TEXT NOT NULL,
  title_en TEXT,
  desc_id TEXT,
  desc_en TEXT,
  url TEXT NOT NULL,
  icon TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

-- Struktur organisasi KPMAI (pimpinan & sekretariat). Auditor ada di tabel auditors.
CREATE TABLE IF NOT EXISTS staff (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'sekretariat' CHECK (kind IN ('pimpinan','sekretariat')),
  position_id TEXT,
  position_en TEXT,
  email TEXT,
  photo TEXT,
  bio_id TEXT,
  bio_en TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

-- ---------------------------------------------------------------- Unit kerja & prodi
CREATE TABLE IF NOT EXISTS units (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('fakultas','pascasarjana','lembaga','biro','unit')),
  code TEXT,
  name_id TEXT NOT NULL,
  name_en TEXT,
  head_name TEXT,
  email TEXT,
  phone TEXT,
  description_id TEXT,
  description_en TEXT,
  auditable BOOLEAN NOT NULL DEFAULT true,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS prodi (
  id SERIAL PRIMARY KEY,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'S1' CHECK (level IN ('D3','D4','S1','Profesi','S2','S3')),
  accreditor TEXT,                                 -- BAN-PT atau nama LAM (mis. LAMEMBA, LAM-TEKNIK, LAMDIK)
  active BOOLEAN NOT NULL DEFAULT true,
  sort INT NOT NULL DEFAULT 0,
  UNIQUE (unit_id, name, level)
);

-- Pimpinan/PIC mutu: GJM (fakultas), UPM (prodi/unit), PIC dokumen
CREATE TABLE IF NOT EXISTS pics (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'UPM' CHECK (role IN ('GJM','UPM','PIC')),
  name TEXT NOT NULL,
  unit_id INT REFERENCES units(id) ON DELETE CASCADE,
  prodi_id INT REFERENCES prodi(id) ON DELETE CASCADE,
  email TEXT,
  phone TEXT,
  sk_number TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

-- ---------------------------------------------------------------- Akreditasi
CREATE TABLE IF NOT EXISTS accreditations (
  id SERIAL PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('institusi','prodi','internasional')),
  prodi_id INT REFERENCES prodi(id) ON DELETE CASCADE,
  body TEXT NOT NULL,                              -- BAN-PT, LAM-..., AUN-QA, ABET, dst.
  rank TEXT NOT NULL CHECK (rank IN ('unggul','baik_sekali','baik','sementara','tersertifikasi','proses')),
  sk_number TEXT,
  sk_date DATE,
  valid_until DATE,
  file TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,         -- hanya yang terverifikasi + berkas tampil di arsip publik
  notes TEXT,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (scope <> 'prodi' OR prodi_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS accreditations_prodi_idx ON accreditations (prodi_id, valid_until);

CREATE TABLE IF NOT EXISTS new_programs (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'S1',
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  stage TEXT NOT NULL DEFAULT 'usulan' CHECK (stage IN ('usulan','izin_pendirian','akreditasi_minimum','beroperasi','ditunda')),
  target_date DATE,
  sk_number TEXT,
  notes_id TEXT,
  notes_en TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

-- ---------------------------------------------------------------- Dokumen, regulasi & SOP
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('regulasi_internal','regulasi_eksternal','sop','template','panduan','pedoman_ami','instrumen_ami','daftar_tilik','dokumen_spmi','laporan_kinerja','materi','publikasi','renstra')),
  spmi_stage TEXT CHECK (spmi_stage IN ('umum','penetapan','pelaksanaan','evaluasi','pengendalian','peningkatan')),
  doc_number TEXT,                                 -- Nomor SK / nomor dokumen
  doc_year INT,
  title_id TEXT NOT NULL,
  title_en TEXT,
  description_id TEXT,
  description_en TEXT,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,   -- untuk SOP per unit
  status TEXT NOT NULL DEFAULT 'berlaku' CHECK (status IN ('berlaku','arsip','dicabut')),
  effective_date DATE,
  file TEXT,
  url TEXT,
  downloads INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS documents_kind_idx ON documents (kind, status, doc_year);

-- ---------------------------------------------------------------- Audit Mutu Internal (AMI)
CREATE TABLE IF NOT EXISTS auditors (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  nidn TEXT,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  cert_number TEXT,
  cert_body TEXT,
  cert_valid_until DATE,
  expertise TEXT,
  status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','nonaktif','pelatihan')),
  photo TEXT,
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS ami_periods (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  year INT NOT NULL,
  start_date DATE,
  end_date DATE,
  scope_id TEXT,
  scope_en TEXT,
  standards TEXT,
  status TEXT NOT NULL DEFAULT 'rencana' CHECK (status IN ('rencana','berjalan','selesai')),
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS ami_audits (
  id SERIAL PRIMARY KEY,
  period_id INT NOT NULL REFERENCES ami_periods(id) ON DELETE CASCADE,
  prodi_id INT REFERENCES prodi(id) ON DELETE CASCADE,
  unit_id INT REFERENCES units(id) ON DELETE CASCADE,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ,
  mode TEXT NOT NULL DEFAULT 'offline' CHECK (mode IN ('offline','online','hybrid')),
  location TEXT,
  scope_id TEXT,
  scope_en TEXT,
  lead_auditor_id INT REFERENCES auditors(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'terjadwal' CHECK (status IN ('terjadwal','selesai','ditunda','batal')),
  show_in_calendar BOOLEAN NOT NULL DEFAULT true,
  published BOOLEAN NOT NULL DEFAULT true,
  CHECK (prodi_id IS NOT NULL OR unit_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS ami_audits_period_idx ON ami_audits (period_id, start_at);

CREATE TABLE IF NOT EXISTS ami_audit_auditors (
  id SERIAL PRIMARY KEY,
  audit_id INT NOT NULL REFERENCES ami_audits(id) ON DELETE CASCADE,
  auditor_id INT NOT NULL REFERENCES auditors(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'anggota' CHECK (role IN ('ketua','anggota','observer')),
  UNIQUE (audit_id, auditor_id)
);

-- Temuan AMI: rinci hanya untuk admin/editor; situs publik hanya menampilkan agregat
CREATE TABLE IF NOT EXISTS ami_findings (
  id SERIAL PRIMARY KEY,
  audit_id INT NOT NULL REFERENCES ami_audits(id) ON DELETE CASCADE,
  standard TEXT,
  category TEXT NOT NULL DEFAULT 'minor' CHECK (category IN ('observasi','minor','mayor','ofi')),
  description TEXT NOT NULL,
  rtl TEXT,                                        -- rencana tindak lanjut auditee
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'terbuka' CHECK (status IN ('terbuka','rtl_diajukan','terverifikasi','ditutup')),
  verified_at DATE,
  verification_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- Kegiatan, berita, benchmarking, galeri
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('ami','workshop','sosialisasi','pelatihan','rtm','benchmarking','visitasi','simulasi','rapat','lainnya')),
  title_id TEXT NOT NULL,
  title_en TEXT,
  description_id TEXT,
  description_en TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ,
  all_day BOOLEAN NOT NULL DEFAULT false,
  location TEXT,
  mode TEXT NOT NULL DEFAULT 'offline' CHECK (mode IN ('offline','online','hybrid')),
  online_url TEXT,
  organizer TEXT,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  registration_open BOOLEAN NOT NULL DEFAULT false,
  quota INT,
  image TEXT,
  doc_url TEXT,
  recording_url TEXT,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_at IS NULL OR end_at >= start_at)
);
CREATE INDEX IF NOT EXISTS events_start_idx ON events (start_at);

CREATE TABLE IF NOT EXISTS event_registrations (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  affiliation TEXT,
  status TEXT NOT NULL DEFAULT 'terdaftar' CHECK (status IN ('terdaftar','hadir','batal')),
  reg_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS event_reg_unique ON event_registrations (event_id, lower(email)) WHERE status <> 'batal';

CREATE TABLE IF NOT EXISTS news (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL DEFAULT 'berita' CHECK (kind IN ('berita','pengumuman')),
  title_id TEXT NOT NULL,
  title_en TEXT,
  summary_id TEXT,
  summary_en TEXT,
  body_id TEXT,
  body_en TEXT,
  image TEXT,
  pinned BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS benchmarks (
  id SERIAL PRIMARY KEY,
  scope TEXT NOT NULL DEFAULT 'nasional' CHECK (scope IN ('nasional','internasional')),
  partner TEXT NOT NULL,
  country TEXT,
  held_on DATE,
  topic_id TEXT NOT NULL,
  topic_en TEXT,
  outcome_id TEXT,
  outcome_en TEXT,
  doc_url TEXT,
  image TEXT,
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id SERIAL PRIMARY KEY,
  album TEXT,
  title_id TEXT NOT NULL,
  title_en TEXT,
  image TEXT,
  video_url TEXT,
  event_id INT REFERENCES events(id) ON DELETE SET NULL,
  taken_on DATE,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

-- ---------------------------------------------------------------- Layanan mandiri & pengaduan
CREATE TABLE IF NOT EXISTS service_requests (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('pendampingan_akreditasi','pendampingan_audit','validasi_dokumen','surat_keterangan_mutu')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  prodi_id INT REFERENCES prodi(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  details TEXT NOT NULL,
  preferred_date DATE,
  status TEXT NOT NULL DEFAULT 'baru' CHECK (status IN ('baru','diproses','selesai','ditolak')),
  reply TEXT,
  handled_by INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS satisfaction_responses (
  id SERIAL PRIMARY KEY,
  respondent TEXT NOT NULL CHECK (respondent IN ('dosen','tendik','mahasiswa','mitra','lainnya')),
  service TEXT NOT NULL CHECK (service IN ('pendampingan','validasi','ami','dokumen','umum')),
  speed INT NOT NULL CHECK (speed BETWEEN 1 AND 5),
  clarity INT NOT NULL CHECK (clarity BETWEEN 1 AND 5),
  friendliness INT NOT NULL CHECK (friendliness BETWEEN 1 AND 5),
  usefulness INT NOT NULL CHECK (usefulness BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Whistleblowing: boleh anonim; kontak pelapor bersifat opsional
CREATE TABLE IF NOT EXISTS whistle_reports (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('pelanggaran_mutu','pelanggaran_etik','kecurangan_dokumen','aspirasi','lainnya')),
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  occurred_on DATE,
  description TEXT NOT NULL,
  evidence_url TEXT,
  reporter_name TEXT,
  reporter_contact TEXT,
  status TEXT NOT NULL DEFAULT 'diterima' CHECK (status IN ('diterima','verifikasi','ditindaklanjuti','selesai','ditutup')),
  handling_note TEXT,                              -- catatan internal, tidak tampil ke pelapor
  public_reply TEXT,                               -- tampil ke pelapor lewat kode laporan
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  audience TEXT NOT NULL DEFAULT 'umum' CHECK (audience IN ('umum','auditee','auditor','akreditasi')),
  category TEXT,
  q_id TEXT NOT NULL,
  q_en TEXT,
  a_id TEXT NOT NULL,
  a_en TEXT,
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id TEXT,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
