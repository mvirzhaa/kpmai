// Uji asap KPMAI: menjalankan aplikasi pada port acak dan memeriksa rute, alur formulir, peran, dan aturan bisnis.
// Jalankan setelah `npm run setup:demo`. Idempoten & membersihkan data ujinya sendiri.
process.env.NODE_ENV = 'test';
require('dotenv').config();
const http = require('http');
const bcrypt = require('bcryptjs');
const sitemap = require('../src/sitemap');
const { resources } = require('../src/admin/resources');
const { many, one, query, pool } = require('../src/db');
const util = require('../src/util');
const app = require('../src/server');

const PW = 'Demo#2026kpmai';
let base; let fails = 0; let passes = 0;

function client() {
  const jar = {};
  const cookie = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
  async function req(method, path, form) {
    const headers = { cookie: cookie() };
    let body;
    if (form) { body = new URLSearchParams(form).toString(); headers['content-type'] = 'application/x-www-form-urlencoded'; }
    const r = await fetch(base + util.u(path), { method, headers, body, redirect: 'manual' });
    (r.headers.getSetCookie ? r.headers.getSetCookie() : []).forEach((c) => { const [kv] = c.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); });
    const text = r.status >= 300 && r.status < 400 ? '' : await r.text();
    return { status: r.status, text, loc: r.headers.get('location'), type: r.headers.get('content-type') || '' };
  }
  const csrf = (html) => (html.match(/name="_csrf" value="([^"]+)"/) || [])[1];
  return { req, csrf, jar };
}
function check(name, ok, info = '') { if (ok) passes++; else { fails++; console.log('  ✗ ' + name + (info ? ' — ' + info : '')); } }
const BADRE = /undefined|\[object Object\]|NaN|Cannot read|ReferenceError|is not defined/;
const strip = (t) => t.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
const bad = (t) => BADRE.test(strip(t));
const snippet = (t) => (strip(t).match(/.{0,70}(undefined|\[object Object\]|NaN|Cannot read|ReferenceError|is not defined).{0,50}/) || [''])[0].replace(/\s+/g, ' ');
async function get(c, path, want = 200) {
  const r = await c.req('GET', path);
  const ok = r.status === want && (want !== 200 || !bad(r.text));
  check('GET ' + path + ' → ' + want, ok, `status ${r.status}${r.status === 200 && bad(r.text) ? ' | ' + snippet(r.text) : ''}`);
  return r;
}
async function login(email, pw = PW) {
  const c = client();
  const g = await c.req('GET', '/masuk');
  const r = await c.req('POST', '/masuk', { _csrf: c.csrf(g.text), email, password: pw, next: '' });
  check('login ' + email, r.status === 302, 'status ' + r.status + ' ' + (r.loc || ''));
  return c;
}
async function post(c, page, action, data, want = 302, label = '') {
  const g = await c.req('GET', page);
  const r = await c.req('POST', action || page, { _csrf: c.csrf(g.text), ...data });
  check((label || 'POST ' + (action || page)) + ' → ' + want, r.status === want, `status ${r.status} ${r.loc || ''} ${r.status >= 400 ? strip(r.text).replace(/\s+/g, ' ').slice(0, 160) : ''}`);
  return r;
}

async function cleanup() {
  await query(`DELETE FROM event_registrations WHERE email LIKE 'smoke%@contoh.test'`);
  await query(`DELETE FROM events WHERE slug LIKE 'uji-smoke%'`);
  await query(`DELETE FROM documents WHERE title_id LIKE 'Uji Smoke%'`);
  await query(`DELETE FROM accreditations WHERE sk_number LIKE 'SMOKE-%'`);
  await query(`DELETE FROM service_requests WHERE name LIKE 'Uji Smoke%'`);
  await query(`DELETE FROM satisfaction_responses WHERE comment LIKE 'Uji Smoke%'`);
  await query(`DELETE FROM whistle_reports WHERE description LIKE 'Uji Smoke%'`);
  await query(`DELETE FROM ami_findings WHERE description LIKE 'Uji Smoke%'`);
  await query(`DELETE FROM news WHERE slug LIKE 'uji-smoke%'`);
  await query(`DELETE FROM faqs WHERE category = 'Uji'`);
  await query(`DELETE FROM users WHERE email LIKE 'smoke-%@contoh.test'`);
}

(async () => {
  await cleanup();
  const hash = await bcrypt.hash(PW, 10);
  for (const [n, e, r] of [['Smoke Admin', 'smoke-admin@contoh.test', 'admin'], ['Smoke Editor', 'smoke-editor@contoh.test', 'editor'], ['Smoke Pimpinan', 'smoke-pimpinan@contoh.test', 'pimpinan']])
    await query('INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4)', [n, e, hash, r]);
  const server = http.createServer(app).listen(0);
  base = 'http://127.0.0.1:' + server.address().port;
  const anon = client();
  const K = '/kegiatan-desiminasi-dan-benchmarking';

  console.log('· halaman publik (ID & EN)');
  const paths = ['/'];
  sitemap.forEach((s) => { paths.push(s.path); s.children.forEach((c) => paths.push(c.path)); });
  paths.push('/sitemap.xml', '/robots.txt', `${K}/kalender.ics`,
    `${K}/kalender-kegiatan?bulan=2026-12`, `${K}/kalender-kegiatan?bulan=2027-01&tampil=daftar`, `${K}/kalender-kegiatan?jenis=ami`, `${K}/kalender-kegiatan?bulan=salah`, `${K}/kalender-kegiatan?jenis=ngawur`,
    `${K}/berita-dan-agenda-kegiatan?jenis=pengumuman`, `${K}/benchmarking-nasional-dan-internasional?lingkup=internasional`,
    '/dokumen-peraturan-dan-sop/pencarian-dokumen?q=SOP&tahun=2025&status=berlaku', '/dokumen-peraturan-dan-sop/pencarian-dokumen?nomor=SK&jenis=sop', '/dokumen-peraturan-dan-sop/pencarian-dokumen?page=99&tahun=abc',
    '/audit-mutu-internal/jadwal-dan-ruang-lingkup-audit?periode=999', '/akreditasi-dan-prodi-baru/status-akreditasi-nasional?q=manajemen', '/akreditasi-dan-prodi-baru/arsip-sertifikat-dan-sk-akreditasi?q=baik',
    '/area-kerja-dan-unit-mutu/program-studi?jenjang=vokasi&q=a', '/area-kerja-dan-unit-mutu/gjm-upm-dan-direktori-pic?peran=GJM&q=FT', '/layanan-dan-pengaduan/faq-dan-panduan?untuk=auditor', '/masuk');
  (await many(`SELECT slug FROM events WHERE published`)).forEach((v) => paths.push(`${K}/kegiatan/${v.slug}`));
  (await many(`SELECT slug FROM news WHERE published`)).forEach((v) => paths.push(`${K}/berita-dan-agenda-kegiatan/${v.slug}`));
  for (const p of paths) await get(anon, p);
  await anon.req('GET', '/bahasa/en');
  for (const p of paths.filter((x) => !/\.(xml|txt|ics)$/.test(x))) await get(anon, p);
  await anon.req('GET', '/bahasa/id');
  await get(anon, '/halaman-tidak-ada', 404);
  await get(anon, `${K}/kegiatan/tidak-ada`, 404);
  await get(anon, `${K}/berita-dan-agenda-kegiatan/tidak-ada`, 404);
  await get(anon, '/dokumen/999999/unduh', 404);
  await get(anon, '/cari?q=sop', 302); await get(anon, '/cari', 302);
  await get(anon, '/admin', 302);
  await get(anon, '/admin/konten/documents', 302);
  await get(anon, '/admin/laporan-mutu', 302);
  const redir = await anon.req('GET', '/kalender'); check('/kalender → 301 ke kalender kegiatan', redir.status === 301 && /kalender-kegiatan/.test(redir.loc || ''));
  const open = await anon.req('GET', '/bahasa/en?next=//evil.example'); check('open redirect pada ganti bahasa ditolak', open.loc === util.u('/'), open.loc);
  await anon.req('GET', '/bahasa/id');
  const xml = await anon.req('GET', '/sitemap.xml'); check('sitemap.xml memuat 35+ URL', (xml.text.match(/<loc>/g) || []).length >= 35, String((xml.text.match(/<loc>/g) || []).length));

  console.log('· aturan publik');
  {
    const cal = await anon.req('GET', `${K}/kalender-kegiatan?bulan=${(await one(`SELECT to_char(start_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM') AS m FROM events WHERE slug = 'kegiatan-contoh-2'`)).m}`);
    check('kalender memuat event demo', /Workshop Penyusunan LED/.test(cal.text) && /class="cal"/.test(cal.text), 'status ' + cal.status + ' ' + (cal.text.match(/Desember 2026|December 2026|<h1[^>]*>[^<]*/) || [''])[0]);
    const ics = await anon.req('GET', `${K}/kalender.ics`);
    check('.ics valid & memuat event', /BEGIN:VCALENDAR/.test(ics.text) && /BEGIN:VEVENT/.test(ics.text) && /END:VCALENDAR/.test(ics.text) && ics.type.includes('text/calendar'));
    const one1 = await anon.req('GET', `${K}/kegiatan/kegiatan-contoh-2/ics`);
    check('.ics per kegiatan', /BEGIN:VEVENT/.test(one1.text));
    // AMI muncul di kalender, kecuali show_in_calendar dimatikan
    const au = await one(`SELECT id, to_char(start_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM') AS m FROM ami_audits WHERE status = 'terjadwal' ORDER BY start_at LIMIT 1`);
    const c1 = await anon.req('GET', `${K}/kalender-kegiatan?bulan=${au.m}&tampil=daftar`);
    check('audit AMI terjadwal tampil di kalender', /AMI: /.test(c1.text));
    await query('UPDATE ami_audits SET show_in_calendar = false WHERE id = $1', [au.id]);
    const c2 = await anon.req('GET', `${K}/kalender-kegiatan?bulan=${au.m}&tampil=daftar`);
    await query('UPDATE ami_audits SET show_in_calendar = true WHERE id = $1', [au.id]);
    check('audit disembunyikan dari kalender bila show_in_calendar=false', (c1.text.match(/AMI: /g) || []).length > (c2.text.match(/AMI: /g) || []).length);

    // arsip akreditasi: hanya yang terverifikasi + berkas
    const prodi = (await one(`SELECT id FROM prodi WHERE name = 'Ilmu Hukum'`)).id;
    const mk = (sk, verified, file) => query(`INSERT INTO accreditations (scope, prodi_id, body, rank, sk_number, verified, file, published) VALUES ('prodi',$1,'BAN-PT','baik',$2,$3,$4,true)`, [prodi, sk, verified, file]);
    await mk('SMOKE-A-VERIF-FILE', true, '/uploads/smoke-a.pdf'); await mk('SMOKE-B-VERIF-NOFILE', true, null); await mk('SMOKE-C-UNVERIF-FILE', false, '/uploads/smoke-c.pdf');
    const arc = await anon.req('GET', '/akreditasi-dan-prodi-baru/arsip-sertifikat-dan-sk-akreditasi');
    check('arsip: terverifikasi + berkas tampil', /SMOKE-A-VERIF-FILE/.test(arc.text));
    check('arsip: terverifikasi tanpa berkas tidak tampil', !/SMOKE-B-VERIF-NOFILE/.test(arc.text));
    check('arsip: belum terverifikasi tidak tampil', !/SMOKE-C-UNVERIF-FILE/.test(arc.text));

    // dokumen: filter & unduhan
    await query(`INSERT INTO documents (kind, doc_number, doc_year, title_id, status, url, published) VALUES ('sop','SMOKE/SOP/1',2031,'Uji Smoke SOP Aktif','berlaku','https://example.org/x.pdf',true),('sop','SMOKE/SOP/2',2031,'Uji Smoke SOP Arsip','arsip','https://example.org/y.pdf',true),('sop','SMOKE/SOP/3',2031,'Uji Smoke Draf Tersembunyi','berlaku','https://example.org/z.pdf',false)`);
    const s1 = await anon.req('GET', '/dokumen-peraturan-dan-sop/pencarian-dokumen?tahun=2031');
    check('pencarian: filter tahun', /Uji Smoke SOP Aktif/.test(s1.text) && /Uji Smoke SOP Arsip/.test(s1.text));
    check('pencarian: dokumen tidak terpublikasi tidak muncul', !/Draf Tersembunyi/.test(s1.text));
    const s2 = await anon.req('GET', '/dokumen-peraturan-dan-sop/pencarian-dokumen?tahun=2031&status=berlaku');
    check('pencarian: filter status', /SOP Aktif/.test(s2.text) && !/SOP Arsip/.test(s2.text));
    const s3 = await anon.req('GET', '/dokumen-peraturan-dan-sop/pencarian-dokumen?nomor=SMOKE/SOP/2');
    check('pencarian: filter nomor SK', /SOP Arsip/.test(s3.text) && !/SOP Aktif/.test(s3.text));
    const doc = await one(`SELECT id FROM documents WHERE doc_number = 'SMOKE/SOP/1'`);
    const dl = await anon.req('GET', `/dokumen/${doc.id}/unduh`);
    check('unduh dokumen → redirect & hitung', dl.status === 302 && dl.loc === 'https://example.org/x.pdf' && (await one('SELECT downloads FROM documents WHERE id = $1', [doc.id])).downloads === 1, `${dl.status} ${dl.loc}`);
    const hid = await one(`SELECT id FROM documents WHERE doc_number = 'SMOKE/SOP/3'`);
    check('unduh dokumen tak terpublikasi → 404', (await anon.req('GET', `/dokumen/${hid.id}/unduh`)).status === 404);

    // temuan AMI hanya agregat
    await query(`INSERT INTO ami_findings (audit_id, category, description) SELECT id, 'minor', 'Uji Smoke rahasia temuan internal' FROM ami_audits LIMIT 1`);
    const fnd = await anon.req('GET', '/audit-mutu-internal/temuan-rtl-dan-verifikasi');
    check('temuan AMI: hanya agregat, rincian tidak bocor', !/rahasia temuan internal/.test(fnd.text) && /Ketidaksesuaian/.test(fnd.text));
  }

  console.log('· formulir publik');
  {
    // registrasi event dengan kuota 1
    await query(`INSERT INTO events (slug, type, title_id, start_at, registration_open, quota) VALUES ('uji-smoke-kuota','workshop','Uji Smoke Kuota', now() + interval '10 days', true, 1)`);
    await query(`INSERT INTO events (slug, type, title_id, start_at, registration_open) VALUES ('uji-smoke-tertutup','workshop','Uji Smoke Tertutup', now() + interval '10 days', false)`);
    await query(`INSERT INTO events (slug, type, title_id, start_at, end_at, registration_open) VALUES ('uji-smoke-lampau','workshop','Uji Smoke Lampau', now() - interval '3 days', now() - interval '2 days', true)`);
    const E = `${K}/kegiatan/uji-smoke-kuota`;
    const g = await anon.req('GET', E);
    const noCsrf = await anon.req('POST', E + '/daftar', { name: 'Smoke A', email: 'smoke-a@contoh.test' });
    check('POST tanpa CSRF ditolak', noCsrf.status === 403, 'status ' + noCsrf.status);
    const bot = await anon.req('POST', E + '/daftar', { _csrf: anon.csrf(g.text), name: 'Smoke Bot', email: 'smoke-bot@contoh.test', website: 'http://spam' });
    check('honeypot tidak membuat pendaftaran', (await one(`SELECT count(*)::int AS n FROM event_registrations WHERE email = 'smoke-bot@contoh.test'`)).n === 0, 'status ' + bot.status);
    const bad1 = await anon.req('POST', E + '/daftar', { _csrf: anon.csrf(g.text), name: 'x', email: 'bukan-email' });
    check('pendaftaran tidak valid → 422', bad1.status === 422, 'status ' + bad1.status);
    const ok = await anon.req('POST', E + '/daftar', { _csrf: anon.csrf(g.text), name: 'Smoke Peserta A', email: 'smoke-a@contoh.test', phone: '081234567890' });
    check('pendaftaran event → 302 dengan kode', ok.status === 302 && /kode=REG-/.test(ok.loc || ''), ok.status + ' ' + ok.loc);
    if (ok.loc) { const t = await anon.req('GET', ok.loc); check('halaman tiket memuat kode', /REG-[A-Z0-9]{7}/.test(t.text)); }
    const full = await anon.req('POST', E + '/daftar', { _csrf: anon.csrf(g.text), name: 'Smoke Peserta B', email: 'smoke-b@contoh.test' });
    check('kuota penuh → 422', full.status === 422, 'status ' + full.status);
    await query(`UPDATE events SET quota = 5 WHERE slug = 'uji-smoke-kuota'`);
    const dup = await anon.req('POST', E + '/daftar', { _csrf: anon.csrf(g.text), name: 'Smoke Peserta A', email: 'SMOKE-A@contoh.test' });
    check('email ganda pada event yang sama → 422', dup.status === 422, 'status ' + dup.status);
    const cl = await anon.req('POST', `${K}/kegiatan/uji-smoke-tertutup/daftar`, { _csrf: anon.csrf(g.text), name: 'Smoke Peserta C', email: 'smoke-c@contoh.test' });
    check('pendaftaran ditutup → 422', cl.status === 422, 'status ' + cl.status);
    const pa = await anon.req('POST', `${K}/kegiatan/uji-smoke-lampau/daftar`, { _csrf: anon.csrf(g.text), name: 'Smoke Peserta D', email: 'smoke-d@contoh.test' });
    check('kegiatan lampau → 422', pa.status === 422, 'status ' + pa.status);

    // permohonan layanan + pelacakan
    const RQ = '/layanan-dan-pengaduan/permohonan-pendampingan';
    const rg = await anon.req('GET', RQ);
    const rb = await anon.req('POST', RQ, { _csrf: anon.csrf(rg.text), kind: 'pendampingan_akreditasi', name: 'Uji Smoke Pemohon', email: 'smoke-req@contoh.test', subject: 'x', details: 'pendek' });
    check('permohonan tidak valid → 422', rb.status === 422, 'status ' + rb.status);
    const rw = await anon.req('POST', RQ, { _csrf: anon.csrf(rg.text), kind: 'validasi_dokumen', name: 'Uji Smoke Pemohon', email: 'smoke-req@contoh.test', subject: 'Perihal uji otomatis', details: 'Uraian kebutuhan uji otomatis yang cukup panjang.' });
    check('jenis di luar halaman ditolak (validasi di halaman pendampingan)', rw.status === 422, 'status ' + rw.status);
    const rr = await anon.req('POST', RQ, { _csrf: anon.csrf(rg.text), kind: 'pendampingan_akreditasi', name: 'Uji Smoke Pemohon', email: 'smoke-req@contoh.test', subject: 'Perihal uji otomatis', details: 'Uraian kebutuhan uji otomatis yang cukup panjang.' });
    check('permohonan → 302', rr.status === 302, 'status ' + rr.status);
    const req1 = await one(`SELECT code FROM service_requests WHERE name = 'Uji Smoke Pemohon'`);
    check('permohonan tersimpan dengan kode REQ-', req1 && /^REQ-/.test(req1.code), JSON.stringify(req1));
    await query(`UPDATE service_requests SET status = 'diproses', reply = 'Tanggapan uji untuk pemohon' WHERE code = $1`, [req1.code]);
    const tr = await anon.req('GET', `${RQ}?kode=${req1.code}&email=smoke-req@contoh.test`);
    check('pelacakan dengan kode + email benar', /Tanggapan uji untuk pemohon/.test(tr.text));
    const tw = await anon.req('GET', `${RQ}?kode=${req1.code}&email=orang-lain@contoh.test`);
    check('pelacakan dengan email salah tidak membocorkan', !/Tanggapan uji/.test(tw.text) && /tidak ditemukan|not found/i.test(tw.text));
    const tk = await anon.req('GET', `/layanan-dan-pengaduan/validasi-dokumen-dan-surat-keterangan-mutu?kode=${req1.code}&email=smoke-req@contoh.test`);
    check('kode permohonan tak terlacak dari halaman jenis lain', !/Tanggapan uji/.test(tk.text));

    // survei
    const SV = '/layanan-dan-pengaduan/survei-kepuasan-layanan';
    const sg = await anon.req('GET', SV);
    const sb = await anon.req('POST', SV, { _csrf: anon.csrf(sg.text), respondent: 'dosen', service: 'ami', speed: '9', clarity: '4', friendliness: '4', usefulness: '4' });
    check('survei skor di luar 1–5 → 422', sb.status === 422, 'status ' + sb.status);
    const before = (await one('SELECT count(*)::int AS n FROM satisfaction_responses')).n;
    const so = await anon.req('POST', SV, { _csrf: anon.csrf(sg.text), respondent: 'dosen', service: 'ami', speed: '5', clarity: '4', friendliness: '4', usefulness: '5', comment: 'Uji Smoke komentar' });
    check('survei valid → 302 & tersimpan', so.status === 302 && (await one('SELECT count(*)::int AS n FROM satisfaction_responses')).n === before + 1, 'status ' + so.status);

    // whistleblowing
    const WB = '/layanan-dan-pengaduan/aspirasi-dan-whistleblowing';
    const wg = await anon.req('GET', WB);
    const wbad = await anon.req('POST', WB, { _csrf: anon.csrf(wg.text), category: 'aspirasi', description: 'pendek' });
    check('laporan terlalu pendek → 422', wbad.status === 422, 'status ' + wbad.status);
    const wurl = await anon.req('POST', WB, { _csrf: anon.csrf(wg.text), category: 'aspirasi', description: 'Uji Smoke laporan dengan tautan berbahaya.', evidence_url: 'javascript:alert(1)' });
    check('tautan bukti non-http ditolak', wurl.status === 422, 'status ' + wurl.status);
    const wok = await anon.req('POST', WB, { _csrf: anon.csrf(wg.text), category: 'aspirasi', description: 'Uji Smoke laporan anonim yang cukup panjang.', anonim: '1', reporter_name: 'Nama Rahasia', reporter_contact: 'rahasia@contoh.test' });
    check('laporan whistleblowing → 302', wok.status === 302, 'status ' + wok.status);
    const wr = await one(`SELECT * FROM whistle_reports WHERE description LIKE 'Uji Smoke laporan anonim%'`);
    check('anonim: nama & kontak tidak disimpan', wr && !wr.reporter_name && !wr.reporter_contact, JSON.stringify(wr));
    await query(`UPDATE whistle_reports SET status = 'verifikasi', handling_note = 'CATATAN-INTERNAL-RAHASIA', public_reply = 'Laporan sedang diverifikasi' WHERE id = $1`, [wr.id]);
    const wt = await anon.req('GET', `${WB}?kode=${wr.code}`);
    check('pelacakan laporan: tanggapan publik tampil, catatan internal tidak', /Laporan sedang diverifikasi/.test(wt.text) && !/CATATAN-INTERNAL-RAHASIA/.test(wt.text));
    const wn = await anon.req('GET', `${WB}?kode=WB-TIDAKADA`);
    check('kode laporan tak dikenal → pesan tidak ditemukan', /tidak ditemukan|not found/i.test(wn.text));
  }

  console.log('· peran & hak akses');
  const admin = await login('smoke-admin@contoh.test');
  const editor = await login('smoke-editor@contoh.test');
  const pim = await login('smoke-pimpinan@contoh.test');
  const bad_login = client(); const lg = await bad_login.req('GET', '/masuk');
  const lr = await bad_login.req('POST', '/masuk', { _csrf: bad_login.csrf(lg.text), email: 'smoke-admin@contoh.test', password: 'salah-salah' });
  check('login salah tidak berhasil', lr.status !== 302, 'status ' + lr.status);
  const lo = await bad_login.req('POST', '/masuk', { _csrf: bad_login.csrf(lg.text), email: 'smoke-admin@contoh.test', password: PW, next: '//evil.example' });
  check('open redirect pada login ditolak', lo.status === 302 && !/evil/.test(lo.loc || ''), lo.loc);
  for (const c of [admin, editor, pim]) { await get(c, '/admin'); await get(c, '/admin/laporan-mutu'); await get(c, '/admin/laporan-mutu/cetak'); await get(c, '/akun'); }
  await get(admin, '/admin/audit'); await get(admin, '/admin/laporan-mutu/akreditasi.csv');
  await get(editor, '/admin/audit', 403); await get(pim, '/admin/audit', 403);
  await get(pim, '/admin/konten/documents', 403); await get(pim, '/admin/konten/events', 403);
  await get(editor, '/admin/konten/users', 403); await get(editor, '/admin/konten/whistle_reports', 403);
  await get(editor, '/admin/konten/documents'); await get(editor, '/admin/konten/events');
  await get(admin, '/admin/konten/users'); await get(admin, '/admin/konten/whistle_reports');
  const menuEd = await editor.req('GET', '/admin');
  check('menu editor tidak memuat Whistleblowing/Pengguna', !/whistle_reports/.test(menuEd.text) && !/konten\/users/.test(menuEd.text));
  const menuAd = await admin.req('GET', '/admin');
  check('menu admin memuat Whistleblowing & Pengguna', /whistle_reports/.test(menuAd.text) && /konten\/users/.test(menuAd.text));
  const csvAk = await admin.req('GET', '/admin/laporan-mutu/akreditasi.csv');
  check('CSV akreditasi berisi prodi', /Program studi/.test(csvAk.text) && csvAk.type.includes('csv'));
  const pimPost = await pim.req('POST', '/admin/konten/documents/1/hapus', { _csrf: pim.csrf((await pim.req('GET', '/admin')).text) || 'x' });
  check('pimpinan tidak dapat menghapus (403)', pimPost.status === 403, 'status ' + pimPost.status);

  console.log('· CMS: sapuan seluruh resource');
  const B = util.u('/admin/konten');
  for (const [key, r] of Object.entries(resources)) {
    const u = `${B}/${key}`;
    const l = await get(admin, u);
    check(key + ' export.csv', (await admin.req('GET', u + '/export.csv')).status === 200);
    await get(admin, u + '?q=a');
    if (!r.noCreate) { const nf = await get(admin, u + '/baru'); check(key + ' form baru memuat _csrf', !!admin.csrf(nf.text)); }
    const first = (l.text.match(new RegExp(`href="${u.replace(/\//g, '\\/')}\\/(\\d+)\\/edit"`)) || [])[1];
    if (first) await get(admin, `${u}/${first}/edit`);
  }

  console.log('· CMS: buat → ubah → hapus');
  {
    const tokOf = async (c, p) => c.csrf((await c.req('GET', p)).text);
    // dokumen
    let tok = await tokOf(editor, `${B}/documents/baru`);
    const noUnit = await editor.req('POST', `${B}/documents/baru?_csrf=${tok}`, { _csrf: tok, kind: 'sop', title_id: 'Uji Smoke SOP tanpa unit', status: 'berlaku' });
    check('SOP tanpa unit ditolak (422)', noUnit.status === 422, 'status ' + noUnit.status);
    const unit = (await one(`SELECT id FROM units WHERE code = 'FT'`)).id;
    const cr = await editor.req('POST', `${B}/documents/baru?_csrf=${tok}`, { _csrf: tok, kind: 'sop', title_id: 'Uji Smoke SOP CMS <script>alert(1)</script>', doc_number: 'SMOKE/CMS/1', doc_year: '2032', unit_id: String(unit), status: 'berlaku', published: '1', url: 'https://example.org/cms.pdf' });
    check('editor membuat dokumen → 302', cr.status === 302, 'status ' + cr.status + ' ' + strip(cr.text).replace(/\s+/g, ' ').slice(0, 160));
    const d = await one(`SELECT id, title_id FROM documents WHERE doc_number = 'SMOKE/CMS/1'`);
    check('dokumen tersimpan', !!d);
    if (d) {
      const pub = await anon.req('GET', '/dokumen-peraturan-dan-sop/sop-per-unit');
      check('SOP baru tampil pada halaman SOP per unit', /Uji Smoke SOP CMS/.test(pub.text));
      check('judul dokumen di-escape (tanpa <script> mentah)', !/<script>alert\(1\)<\/script>/.test(pub.text));
      tok = await tokOf(editor, `${B}/documents/${d.id}/edit`);
      const up = await editor.req('POST', `${B}/documents/${d.id}/edit?_csrf=${tok}`, { _csrf: tok, kind: 'sop', title_id: 'Uji Smoke SOP CMS diubah', doc_number: 'SMOKE/CMS/1', doc_year: '2032', unit_id: String(unit), status: 'arsip', published: '1', url: 'https://example.org/cms.pdf' });
      check('ubah dokumen → 302', up.status === 302, 'status ' + up.status);
      check('perubahan status tersimpan', (await one('SELECT status FROM documents WHERE id = $1', [d.id])).status === 'arsip');
      const noTok = await editor.req('POST', `${B}/documents/${d.id}/hapus`, {});
      check('hapus tanpa CSRF ditolak', noTok.status === 403 && !!(await one('SELECT 1 FROM documents WHERE id = $1', [d.id])), 'status ' + noTok.status);
      const del = await editor.req('POST', `${B}/documents/${d.id}/hapus`, { _csrf: tok });
      check('hapus dokumen → 302', del.status === 302 && !(await one('SELECT 1 FROM documents WHERE id = $1', [d.id])), 'status ' + del.status);
    }
    // halaman CMS (konten sitemap)
    const pg = await one(`SELECT id, body_id FROM pages WHERE slug = 'profil-kpmai/sejarah-dan-dasar-pembentukan'`);
    tok = await tokOf(admin, `${B}/pages/${pg.id}/edit`);
    const full = await one('SELECT * FROM pages WHERE id = $1', [pg.id]);
    const ed = await admin.req('POST', `${B}/pages/${pg.id}/edit?_csrf=${tok}`, { _csrf: tok, slug: full.slug, section: full.section || '', title_id: full.title_id, title_en: full.title_en || '', summary_id: full.summary_id || '', summary_en: full.summary_en || '', body_id: '<p>Isi uji smoke</p><script>alert(1)</script><img src=x onerror=alert(1)>', body_en: '', sort: '0', published: '1' });
    check('admin mengubah halaman CMS → 302', ed.status === 302, 'status ' + ed.status);
    const pubp = await anon.req('GET', '/profil-kpmai/sejarah-dan-dasar-pembentukan');
    check('isi halaman CMS tampil di situs', /Isi uji smoke/.test(pubp.text));
    check('HTML dari CMS disanitasi (tanpa script/onerror)', !/<script>alert\(1\)/.test(pubp.text) && !/onerror/.test(pubp.text));
    await query('UPDATE pages SET body_id = $1 WHERE id = $2', [pg.body_id, pg.id]);
    // event dibuat editor tampil di kalender
    tok = await tokOf(editor, `${B}/events/baru`);
    const ev = await editor.req('POST', `${B}/events/baru?_csrf=${tok}`, { _csrf: tok, title_id: 'Uji Smoke Event CMS', slug: 'uji-smoke-event-cms', type: 'rapat', start_at: '2030-05-10T09:00', end_at: '2030-05-10T11:00', mode: 'offline', location: 'Ruang Uji', published: '1' });
    check('editor membuat event → 302', ev.status === 302, 'status ' + ev.status + ' ' + strip(ev.text).replace(/\s+/g, ' ').slice(0, 160));
    const evBad = await editor.req('POST', `${B}/events/baru?_csrf=${tok}`, { _csrf: tok, title_id: 'Uji Smoke Event Salah', slug: 'uji-smoke-salah', type: 'rapat', start_at: '2030-05-10T11:00', end_at: '2030-05-10T09:00', mode: 'offline', published: '1' });
    check('event dengan selesai < mulai ditolak', evBad.status === 422 && !(await one(`SELECT 1 FROM events WHERE slug = 'uji-smoke-salah'`)), 'status ' + evBad.status);
    const cm = await anon.req('GET', `${K}/kalender-kegiatan?bulan=2030-05`);
    check('event baru muncul di kalender bulan terkait', /Uji Smoke Event CMS/.test(cm.text));
    // akreditasi: verified tanpa berkas ditolak
    tok = await tokOf(admin, `${B}/accreditations/baru`);
    const prodi = (await one(`SELECT id FROM prodi WHERE name = 'Ilmu Hukum'`)).id;
    const av = await admin.req('POST', `${B}/accreditations/baru?_csrf=${tok}`, { _csrf: tok, scope: 'prodi', prodi_id: String(prodi), body: 'BAN-PT', rank: 'baik', sk_number: 'SMOKE-CMS-V', verified: '1', published: '1' });
    check('akreditasi terverifikasi tanpa berkas ditolak (422)', av.status === 422 && !(await one(`SELECT 1 FROM accreditations WHERE sk_number = 'SMOKE-CMS-V'`)), 'status ' + av.status);
    const as = await admin.req('POST', `${B}/accreditations/baru?_csrf=${tok}`, { _csrf: tok, scope: 'prodi', prodi_id: String(prodi), body: 'BAN-PT', rank: 'baik', sk_number: 'SMOKE-CMS-U', published: '1' });
    check('akreditasi belum terverifikasi dapat disimpan', as.status === 302 && !!(await one(`SELECT 1 FROM accreditations WHERE sk_number = 'SMOKE-CMS-U'`)), 'status ' + as.status);
    // whistle: admin menanggapi
    const wr = await one(`SELECT id FROM whistle_reports WHERE description LIKE 'Uji Smoke laporan anonim%'`);
    tok = await tokOf(admin, `${B}/whistle_reports/${wr.id}/edit`);
    const wu = await admin.req('POST', `${B}/whistle_reports/${wr.id}/edit?_csrf=${tok}`, { _csrf: tok, status: 'selesai', handling_note: 'ditangani', public_reply: 'Terima kasih, sudah ditindaklanjuti' });
    check('admin menanggapi laporan → 302', wu.status === 302 && (await one('SELECT status FROM whistle_reports WHERE id = $1', [wr.id])).status === 'selesai', 'status ' + wu.status);
    // admin tidak dapat menghapus dirinya sendiri
    const me = await one(`SELECT id FROM users WHERE email = 'smoke-admin@contoh.test'`);
    tok = await tokOf(admin, `${B}/users`);
    const selfDel = await admin.req('POST', `${B}/users/${me.id}/hapus`, { _csrf: tok });
    check('admin tidak dapat menghapus akunnya sendiri', !!(await one('SELECT 1 FROM users WHERE id = $1', [me.id])), 'status ' + selfDel.status);
    // jejak audit memuat aktivitas
    const au = await get(admin, '/admin/audit');
    check('jejak audit tidak kosong', !/Belum ada catatan/.test(au.text));
  }

  console.log('· laporan mutu');
  {
    const rep = await get(admin, '/admin/laporan-mutu');
    check('laporan memuat KPI & tabel prodi', /Prodi berperingkat/.test(rep.text) && /Teknik Informatika/.test(rep.text));
    const pr = await get(pim, '/admin/laporan-mutu/cetak');
    check('versi cetak memuat tombol cetak', /data-print/.test(pr.text));
    await get(anon, '/admin/laporan-mutu/cetak', 302);
  }

  await cleanup();
  server.close();
  console.log(`\nSelesai: ${passes} lolos, ${fails} gagal.`);
  await pool.end();
  process.exit(fails ? 1 : 0);
})().catch(async (e) => { console.error('Uji berhenti karena galat:', e); try { await cleanup(); await pool.end(); } catch (_) {} process.exit(2); });
