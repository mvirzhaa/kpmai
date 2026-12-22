# Website KPMAI UIKA (Node.js + PostgreSQL)

Situs publik KPMAI (Komisi Penjaminan Mutu & Akreditasi Internal) Universitas Ibn Khaldun Bogor, lengkap dengan CMS admin
untuk mengolah seluruh halaman front page dan **kalender kegiatan**. Dwibahasa ID/EN, gaya sama dengan website INCO/UPB/UCC.

## Menjalankan

```bash
cp .env.example .env        # atau edit .env: DATABASE_URL, SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run setup               # migrasi + data awal (halaman, unit, prodi, FAQ, admin)
npm run setup:demo          # sama + data CONTOH (dokumen, AMI, event, berita, akreditasi contoh)
npm start                   # http://localhost:3000
npm run smoke               # uji otomatis (421 pemeriksaan); membersihkan data ujinya sendiri
```

Bila `ADMIN_PASSWORD` kosong, kata sandi admin acak dicetak sekali di konsol saat seed. Masuk di `/masuk`, CMS di `/admin`.

## Peran

| Peran | Akses |
|---|---|
| admin | Semua modul CMS, Pengguna, Laporan Whistleblowing, Jejak Audit |
| editor | Kelola konten (halaman, dokumen, event, berita, AMI, akreditasi, dll.) kecuali Pengguna & Whistleblowing |
| pimpinan | Hanya baca: Dasbor, Laporan Mutu (+ cetak/CSV), Kalender |

Akun demo (hanya dengan `setup:demo`, ganti/hapus sebelum produksi): `editor@contoh.test`, `pimpinan@contoh.test`, kata sandi `Demo#2026kpmai`.

## Fitur utama

- Seluruh halaman sesuai sitemap (9 menu + Beranda) digerakkan dari `src/sitemap.js`; isi tiap halaman dapat diedit di CMS → *Halaman*.
- **Kalender Kegiatan**: tampilan bulan/daftar, filter jenis, unduh `.ics` (semua & per kegiatan). Menggabungkan event dan jadwal audit AMI (bila `show_in_calendar`).
- Pendaftaran peserta event (kuota, anti-ganda, kode `REG-…`), permohonan layanan (kode `REQ-…` + email untuk pelacakan), survei kepuasan, whistleblowing (boleh anonim, kode `WB-…`).
- Pencarian dokumen: nomor SK, tahun, jenis, unit, status; hitung unduhan.
- Dasbor admin, Laporan Mutu (versi cetak, CSV akreditasi), Jejak Audit.

## Catatan penting

- **Portal AMI** (SISTER/SIM Mutu) adalah sistem eksternal: situs ini hanya memuat panduan + tautan. Isi pengaturan `ami_portal_url`.
- Isi juga pengaturan `map_embed`, `map_link`, `whatsapp` di CMS → Pengaturan.
- KPI beranda dihitung otomatis dan bersifat **indikatif**; dasar resmi tetap SK/sertifikat. Arsip publik hanya menampilkan akreditasi yang *terverifikasi* dan *berkas*-nya ada.
- Temuan AMI di publik hanya agregat; rincian temuan dan catatan penanganan whistleblowing tidak pernah ditampilkan publik.
- Semua data demo/seed adalah **contoh** (termasuk data akreditasi berlabel "DATA CONTOH") dan harus diganti dengan data resmi.
- Keamanan: CSRF berbasis sesi, helmet/CSP tanpa inline script, rate limit, honeypot, whitelist unggahan, sanitasi HTML dari CMS, proteksi formula CSV.
