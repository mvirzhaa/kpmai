const express = require('express');
const { many, one, query, tx } = require('../db');
const util = require('../util');
const sitemap = require('../sitemap');
const { qualityStats, prodiAccreditation, CURRENT } = require('../quality');
const { h, view, leaves, str, isEmail, intOr, like, formLimiter, lookupLimiter, pager } = require('./helpers');
const { renderLeaf, queryDocs, isEn, crumbHome } = require('./common');

const router = express.Router();
const renderLeafX = renderLeaf;
const custom = {}; // path sitemap -> handler khusus (sisanya memakai halaman CMS generik)
const leaf = (path, fn) => { custom[path] = h(fn); };
const P = (si, ci) => sitemap[si].children[ci].path;
const secOf = (path) => sitemap.find((s) => path.indexOf(s.path) === 0);
const crumbsTo = (L, path, last) => {
  const s = secOf(path); const i = L ? 1 : 0; const out = [crumbHome(L)];
  if (s) { out.push({ label: s.title[i], href: util.u(s.path) }); const c = s.children.find((x) => x.path === path); if (c && last) out.push({ label: c.title[i], href: util.u(c.path) }); else if (c) out.push({ label: c.title[i] }); }
  if (last) out.push({ label: last });
  return out;
};
const EVT_TYPE_BADGE = { ami: 'ami', rtm: 'rtm', workshop: 'wk', sosialisasi: 'wk', pelatihan: 'wk', benchmarking: 'bm', visitasi: 'vis', simulasi: 'vis', rapat: 'ot', lainnya: 'ot' };
const dayKey = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: util.TZ });

// ------------------------------------------------------------------ bahasa, robots, sitemap.xml
router.get('/bahasa/:code', (req, res) => {
  const code = req.params.code === 'en' ? 'en' : 'id';
  res.setHeader('Set-Cookie', `kpmai_lang=${code}; Path=${util.getBasePath() || '/'}; Max-Age=31536000; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  res.redirect(util.safeNext(req.query.next, util.u('/')));
});
router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: ${util.u('/admin')}\nDisallow: ${util.u('/masuk')}\nDisallow: ${util.u('/akun')}\nDisallow: ${util.u('/cari')}\nSitemap: ${res.locals.baseUrl}/sitemap.xml\n`);
});
router.get('/sitemap.xml', h(async (req, res) => {
  const base = res.locals.baseUrl;
  const urls = ['/'];
  sitemap.forEach((s) => { urls.push(s.path); s.children.forEach((c) => urls.push(c.path)); });
  const K = '/kegiatan-desiminasi-dan-benchmarking';
  (await many('SELECT slug FROM events WHERE published')).forEach((x) => urls.push(`${K}/kegiatan/${x.slug}`));
  (await many('SELECT slug FROM news WHERE published')).forEach((x) => urls.push(`${K}/berita-dan-agenda-kegiatan/${x.slug}`));
  const esc = (s) => s.replace(/&/g, '&amp;');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(base + u)}</loc></url>`).join('\n')}\n</urlset>`);
}));
router.get('/cari', (req, res) => res.redirect(util.u('/dokumen-peraturan-dan-sop/pencarian-dokumen' + (str(req.query.q, 80) ? '?q=' + encodeURIComponent(str(req.query.q, 80)) : ''))));
router.get('/kalender', (req, res) => res.redirect(301, util.u('/kegiatan-desiminasi-dan-benchmarking/kalender-kegiatan')));

// ------------------------------------------------------------------ unduhan dokumen (hitung unduhan, lalu arahkan)
router.get('/dokumen/:id/unduh', h(async (req, res, next) => {
  const id = intOr(req.params.id);
  const d = id ? await one('SELECT id, file, url FROM documents WHERE id = $1 AND published', [id]) : null;
  const target = d && (d.file || d.url);
  if (!target || !(/^https?:\/\//i.test(target) || /^\/uploads\//.test(target))) return next();
  await query('UPDATE documents SET downloads = downloads + 1 WHERE id = $1', [d.id]);
  res.redirect(target.startsWith('/') ? util.u(target) : target);
}));

// ------------------------------------------------------------------ beranda
router.get('/', h(async (req, res) => {
  const [kpi, quick, systems, news, notices, events, nextAudits] = await Promise.all([
    qualityStats(),
    many(`SELECT * FROM quick_links WHERE published AND grp = 'akses_cepat' ORDER BY sort, id`),
    many(`SELECT * FROM quick_links WHERE published AND grp = 'sistem_terkait' ORDER BY sort, id`),
    many(`SELECT * FROM news WHERE published AND kind = 'berita' ORDER BY pinned DESC, published_at DESC LIMIT 3`),
    many(`SELECT * FROM news WHERE published AND kind = 'pengumuman' ORDER BY pinned DESC, published_at DESC LIMIT 4`),
    many(`SELECT * FROM events WHERE published AND COALESCE(end_at, start_at) >= now() ORDER BY start_at LIMIT 4`),
    many(`SELECT a.start_at, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee FROM ami_audits a LEFT JOIN prodi p ON p.id = a.prodi_id LEFT JOIN units u ON u.id = a.unit_id
          WHERE a.published AND a.show_in_calendar AND a.status = 'terjadwal' AND a.start_at >= now() ORDER BY a.start_at LIMIT 3`),
  ]);
  res.render('public/home', { kpi, quick, systems, news, notices, events, nextAudits, title: '', lead: '', crumbs: null, bodyClass: 'home' });
}));

// ------------------------------------------------------------------ PROFIL
leaf(P(0, 3), async (req, res) => {
  const [pimpinan, sekretariat, auditors] = await Promise.all([
    many(`SELECT * FROM staff WHERE published AND kind = 'pimpinan' ORDER BY sort, id`),
    many(`SELECT * FROM staff WHERE published AND kind = 'sekretariat' ORDER BY sort, id`),
    one(`SELECT count(*) FILTER (WHERE status = 'aktif')::int AS n FROM auditors WHERE published`),
  ]);
  const gjm = await one(`SELECT count(*) FILTER (WHERE role = 'GJM')::int AS gjm, count(*) FILTER (WHERE role = 'UPM')::int AS upm FROM pics WHERE published`);
  await renderLeaf(req, res, 'public/structure', { pimpinan, sekretariat, auditorsActive: auditors.n, gjm });
});
const docLeaf = (path, kinds, extra = {}) => leaf(path, async (req, res) => {
  const { rows } = await queryDocs({ kinds, order: extra.order, limit: 300 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: extra.group || null, showKind: kinds.length > 1, cycle: !!extra.cycle, heading: extra.heading || null });
});
docLeaf(P(0, 4), ['renstra'], { heading: ['Dokumen Renstra & Program Kerja', 'Strategic Plan & Work Programme Documents'] });
docLeaf(P(0, 5), ['laporan_kinerja'], { group: 'year', order: 'd.doc_year DESC NULLS LAST, d.title_id', heading: ['Laporan per Tahun', 'Reports by Year'] });

// ------------------------------------------------------------------ SPMI
leaf(P(1, 0), async (req, res) => {
  const { rows } = await queryDocs({ stage: 'umum', limit: 100 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: null, showKind: true, cycle: true, heading: ['Dokumen Umum SPMI', 'General IQAS Documents'] });
});
['penetapan', 'pelaksanaan', 'evaluasi', 'pengendalian', 'peningkatan'].forEach((stage, i) => {
  leaf(P(1, i + 1), async (req, res) => {
    const { rows } = await queryDocs({ stage, limit: 200 });
    await renderLeaf(req, res, 'public/docs', { docs: rows, group: null, showKind: true, cycle: true, stage, heading: [`Dokumen Tahap ${res.locals.lbl('stage', stage)}`, `${res.locals.lbl('stage', stage)} Stage Documents`] });
  });
});
leaf(P(1, 6), async (req, res) => {
  const { rows } = await queryDocs({ kinds: ['dokumen_spmi'], order: `array_position(ARRAY['umum','penetapan','pelaksanaan','evaluasi','pengendalian','peningkatan'], d.spmi_stage::text), d.doc_year DESC NULLS LAST, d.title_id`, limit: 300 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: 'stage', showKind: false, cycle: true });
});

// ------------------------------------------------------------------ AMI
leaf(P(2, 0), async (req, res) => {
  const { rows } = await queryDocs({ kinds: ['pedoman_ami'], limit: 100 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: null, showKind: false, amiCycle: true, heading: ['Pedoman & Dokumen Acuan AMI', 'AMI Guidelines & Reference Documents'] });
});
leaf(P(2, 1), async (req, res) => {
  const periods = await many(`SELECT * FROM ami_periods WHERE published ORDER BY (status = 'berjalan') DESC, year DESC, start_date DESC NULLS LAST, id DESC`);
  const sel = periods.find((p) => String(p.id) === str(req.query.periode, 10)) || periods[0] || null;
  const audits = sel ? await many(`SELECT a.*, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee, u.name_id AS unit_name, lead.name AS lead_name
      FROM ami_audits a LEFT JOIN prodi p ON p.id = a.prodi_id LEFT JOIN units u ON u.id = COALESCE(a.unit_id, p.unit_id) LEFT JOIN auditors lead ON lead.id = a.lead_auditor_id
      WHERE a.period_id = $1 AND a.published AND a.status <> 'batal' ORDER BY a.start_at, a.id`, [sel.id]) : [];
  await renderLeaf(req, res, 'public/ami-schedule', { periods, sel, audits });
});
leaf(P(2, 2), async (req, res) => {
  const { rows } = await queryDocs({ kinds: ['instrumen_ami', 'daftar_tilik'], limit: 200 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: 'kind', showKind: false });
});
leaf(P(2, 3), async (req, res) => {
  const auditors = await many(`SELECT a.*, COALESCE(u.code, u.name_id) AS unit_name,
      (SELECT count(*) FROM ami_audit_auditors x JOIN ami_audits au ON au.id = x.audit_id WHERE x.auditor_id = a.id AND au.status <> 'batal')::int AS assignments
    FROM auditors a LEFT JOIN units u ON u.id = a.unit_id WHERE a.published ORDER BY (a.status = 'aktif') DESC, a.name`);
  await renderLeaf(req, res, 'public/auditors', { auditors });
});
leaf(P(2, 4), async (req, res) => {
  const periods = await many(`SELECT per.id, per.name, per.year, per.status,
      count(f.id)::int AS total,
      count(f.id) FILTER (WHERE f.category = 'mayor')::int AS mayor, count(f.id) FILTER (WHERE f.category = 'minor')::int AS minor,
      count(f.id) FILTER (WHERE f.category = 'observasi')::int AS observasi, count(f.id) FILTER (WHERE f.category = 'ofi')::int AS ofi,
      count(f.id) FILTER (WHERE f.status = 'terbuka')::int AS terbuka, count(f.id) FILTER (WHERE f.status = 'rtl_diajukan')::int AS rtl,
      count(f.id) FILTER (WHERE f.status = 'terverifikasi')::int AS terverifikasi, count(f.id) FILTER (WHERE f.status = 'ditutup')::int AS ditutup
    FROM ami_periods per LEFT JOIN ami_audits a ON a.period_id = per.id LEFT JOIN ami_findings f ON f.audit_id = a.id
    WHERE per.published GROUP BY per.id ORDER BY per.year DESC, per.start_date DESC NULLS LAST`);
  await renderLeaf(req, res, 'public/ami-findings', { periods });
});
leaf(P(2, 5), async (req, res) => { await renderLeaf(req, res, 'public/ami-portal', {}); });

// ------------------------------------------------------------------ AKREDITASI & PRODI BARU
const ACC_ORDER = `CASE a.rank WHEN 'unggul' THEN 0 WHEN 'baik_sekali' THEN 1 WHEN 'baik' THEN 2 WHEN 'sementara' THEN 3 WHEN 'tersertifikasi' THEN 4 ELSE 5 END`;
leaf(P(3, 0), async (req, res) => {
  const [inst, rows] = await Promise.all([
    many(`SELECT a.* FROM accreditations a WHERE a.published AND a.scope = 'institusi' ORDER BY a.valid_until DESC NULLS FIRST, a.id DESC`),
    prodiAccreditation(),
  ]);
  const summary = {};
  rows.forEach((r) => { const k = r.rank || 'belum'; summary[k] = (summary[k] || 0) + 1; });
  const q = str(req.query.q, 60).toLowerCase();
  const list = q ? rows.filter((r) => `${r.name} ${r.unit_name}`.toLowerCase().includes(q)) : rows;
  await renderLeaf(req, res, 'public/acc-national', { inst, rows: list, summary, total: rows.length, flt: { q } });
});
leaf(P(3, 1), async (req, res) => {
  const rows = await many(`SELECT a.*, p.name AS prodi_name, p.level FROM accreditations a LEFT JOIN prodi p ON p.id = a.prodi_id WHERE a.published AND a.scope = 'internasional' ORDER BY a.valid_until DESC NULLS FIRST, a.id DESC`);
  await renderLeaf(req, res, 'public/acc-intl', { rows });
});
leaf(P(3, 2), async (req, res) => {
  const rows = await prodiAccreditation();
  const groups = {};
  rows.forEach((r) => { const k = r.accreditor || 'BAN-PT'; (groups[k] = groups[k] || []).push(r); });
  const names = Object.keys(groups).sort((a, b) => (a === 'BAN-PT' ? -1 : b === 'BAN-PT' ? 1 : a.localeCompare(b)));
  await renderLeaf(req, res, 'public/acc-lam', { groups, names });
});
leaf(P(3, 3), async (req, res) => {
  const rows = await many(`SELECT n.*, COALESCE(u.code, u.name_id) AS unit_name FROM new_programs n LEFT JOIN units u ON u.id = n.unit_id WHERE n.published ORDER BY n.sort, n.id`);
  await renderLeaf(req, res, 'public/acc-new', { rows });
});
leaf(P(3, 4), async (req, res) => {
  const events = await many(`SELECT * FROM events WHERE published AND type IN ('simulasi','visitasi') AND COALESCE(end_at, start_at) >= now() ORDER BY start_at LIMIT 6`);
  await renderLeaf(req, res, 'public/acc-assist', { events });
});
leaf(P(3, 5), async (req, res) => {
  const q = str(req.query.q, 60);
  const params = []; let where = `a.published AND a.verified AND a.file IS NOT NULL AND a.file <> ''`;
  if (q) { params.push(like(q)); where += ` AND (a.body ILIKE $1 OR a.sk_number ILIKE $1 OR p.name ILIKE $1)`; }
  const rows = await many(`SELECT a.*, p.name AS prodi_name, p.level FROM accreditations a LEFT JOIN prodi p ON p.id = a.prodi_id WHERE ${where} ORDER BY a.sk_date DESC NULLS LAST, a.id DESC`, params);
  await renderLeaf(req, res, 'public/acc-archive', { rows, flt: { q } });
});

// ------------------------------------------------------------------ DOKUMEN, PERATURAN & SOP
docLeaf(P(4, 0), ['regulasi_internal'], { group: 'year' });
docLeaf(P(4, 1), ['regulasi_eksternal'], { group: 'year' });
leaf(P(4, 2), async (req, res) => {
  const { rows } = await queryDocs({ kinds: ['sop'], order: 'u.sort NULLS LAST, u.name_id NULLS LAST, d.doc_year DESC NULLS LAST, d.title_id', limit: 400 });
  await renderLeaf(req, res, 'public/docs', { docs: rows, group: 'unit', showKind: false });
});
docLeaf(P(4, 3), ['template', 'panduan'], { group: 'kind' });
leaf(P(4, 4), async (req, res) => {
  const flt = { q: str(req.query.q, 80), nomor: str(req.query.nomor, 60), tahun: intOr(req.query.tahun) || '', status: str(req.query.status, 10), jenis: str(req.query.jenis, 24), unit: intOr(req.query.unit) || '' };
  const kinds = flt.jenis ? [flt.jenis] : null;
  const per = 20; const page = Math.max(1, intOr(req.query.page, 1));
  const total = (await queryDocs({ kinds, unitId: flt.unit || null, q: flt.q, year: flt.tahun || null, status: flt.status, number: flt.nomor, limit: 1 })).total;
  const pg = pager(total, page, per);
  const { rows } = await queryDocs({ kinds, unitId: flt.unit || null, q: flt.q, year: flt.tahun || null, status: flt.status, number: flt.nomor, limit: per, offset: (pg.page - 1) * per });
  const years = await many('SELECT DISTINCT doc_year FROM documents WHERE published AND doc_year IS NOT NULL ORDER BY doc_year DESC');
  const units = await many(`SELECT DISTINCT u.id, COALESCE(u.code, u.name_id) AS name FROM units u JOIN documents d ON d.unit_id = u.id WHERE d.published ORDER BY name`);
  await renderLeaf(req, res, 'public/doc-search', { docs: rows, total, pg, flt, years, units });
});

// ------------------------------------------------------------------ AREA KERJA & UNIT MUTU
leaf(P(5, 0), async (req, res) => {
  const units = await many(`SELECT * FROM units WHERE published AND kind IN ('fakultas','pascasarjana') ORDER BY sort, id`);
  const rows = await prodiAccreditation();
  const byUnit = {};
  rows.forEach((r) => { (byUnit[r.unit_id] = byUnit[r.unit_id] || []).push(r); });
  await renderLeafX(req, res, 'public/units', { units, byUnit, showProdi: true });
});
leaf(P(5, 1), async (req, res) => {
  const GROUPS = { sarjana: ['S1'], vokasi: ['D3', 'D4'], profesi: ['Profesi'], pascasarjana: ['S2', 'S3'] };
  const jenjang = Object.keys(GROUPS).includes(str(req.query.jenjang, 14)) ? str(req.query.jenjang, 14) : '';
  const q = str(req.query.q, 60).toLowerCase();
  let rows = await prodiAccreditation();
  if (jenjang) rows = rows.filter((r) => GROUPS[jenjang].includes(r.level));
  if (q) rows = rows.filter((r) => `${r.name} ${r.unit_name}`.toLowerCase().includes(q));
  const grouped = {};
  Object.keys(GROUPS).forEach((g) => { grouped[g] = rows.filter((r) => GROUPS[g].includes(r.level)); });
  await renderLeafX(req, res, 'public/prodi', { grouped, jenjang, flt: { q }, total: rows.length });
});
leaf(P(5, 2), async (req, res) => {
  const units = await many(`SELECT * FROM units WHERE published AND kind IN ('lembaga','biro','unit') ORDER BY sort, id`);
  await renderLeafX(req, res, 'public/units', { units, byUnit: {}, showProdi: false });
});
leaf(P(5, 3), async (req, res) => {
  const q = str(req.query.q, 60); const role = ['GJM', 'UPM', 'PIC'].includes(str(req.query.peran, 4)) ? str(req.query.peran, 4) : '';
  const params = []; const where = ['x.published'];
  if (q) { params.push(like(q)); where.push(`(x.name ILIKE $${params.length} OR u.name_id ILIKE $${params.length} OR u.code ILIKE $${params.length} OR p.name ILIKE $${params.length})`); }
  if (role) { params.push(role); where.push(`x.role = $${params.length}`); }
  const rows = await many(`SELECT x.*, COALESCE(u.code, u.name_id) AS unit_name, u.name_id AS unit_full, p.name AS prodi_name, p.level FROM pics x
      LEFT JOIN units u ON u.id = COALESCE(x.unit_id, (SELECT unit_id FROM prodi WHERE id = x.prodi_id)) LEFT JOIN prodi p ON p.id = x.prodi_id
      WHERE ${where.join(' AND ')} ORDER BY array_position(ARRAY['GJM','UPM','PIC'], x.role), u.sort NULLS LAST, p.name NULLS FIRST, x.sort, x.name`, params);
  await renderLeafX(req, res, 'public/pics', { rows, flt: { q, peran: role } });
});
// alias lokal agar view tidak perlu mengetahui path


// ------------------------------------------------------------------ KEGIATAN, DESIMINASI & BENCHMARKING
const K = sitemap[6].path;
async function calendarItems(from, to, tipe) {
  const out = [];
  const ev = await many(`SELECT id, slug, type, title_id, title_en, start_at, end_at, all_day, location, mode FROM events
      WHERE published AND start_at < $2 AND COALESCE(end_at, start_at) >= $1 ${tipe ? 'AND type = $3' : ''} ORDER BY start_at`, tipe ? [from, to, tipe] : [from, to]);
  ev.forEach((e) => out.push({ ...e, kind: 'event', href: `${K}/kegiatan/${e.slug}` }));
  if (!tipe || tipe === 'ami') {
    const au = await many(`SELECT a.id, a.period_id, a.start_at, a.end_at, a.mode, a.location, a.status, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee
        FROM ami_audits a LEFT JOIN prodi p ON p.id = a.prodi_id LEFT JOIN units u ON u.id = a.unit_id
        WHERE a.published AND a.show_in_calendar AND a.status <> 'batal' AND a.start_at < $2 AND COALESCE(a.end_at, a.start_at) >= $1 ORDER BY a.start_at`, [from, to]);
    au.forEach((a) => out.push({ id: 'a' + a.id, kind: 'audit', type: 'ami', title_id: 'AMI: ' + a.auditee, title_en: 'Internal audit: ' + a.auditee, start_at: a.start_at, end_at: a.end_at, all_day: false, location: a.location, mode: a.mode, status: a.status, href: `${P(2, 1)}?periode=${a.period_id}` }));
  }
  return out.sort((x, y) => new Date(x.start_at) - new Date(y.start_at));
}
leaf(P(6, 0), async (req, res) => {
  const nowKey = dayKey(new Date());
  let ym = str(req.query.bulan, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) ym = nowKey.slice(0, 7);
  const [y, m] = ym.split('-').map(Number);
  const tipe = Object.keys(EVT_TYPE_BADGE).includes(str(req.query.jenis, 16)) ? str(req.query.jenis, 16) : '';
  const mode = str(req.query.tampil, 8) === 'daftar' ? 'daftar' : 'bulan';
  const dow = new Date(Date.UTC(y, m - 1, 1, 12)).getUTCDay();
  const lead = (dow + 6) % 7; // pekan dimulai Senin
  const dim = new Date(Date.UTC(y, m, 0, 12)).getUTCDate();
  const weeksN = Math.ceil((lead + dim) / 7);
  const cellDate = (i) => new Date(Date.UTC(y, m - 1, 1 - lead + i, 12)).toISOString().slice(0, 10);
  const gridStart = cellDate(0); const gridEndEx = cellDate(weeksN * 7);
  const items = await calendarItems(new Date(`${gridStart}T00:00:00+07:00`), new Date(`${gridEndEx}T00:00:00+07:00`), tipe);
  const cells = [];
  for (let i = 0; i < weeksN * 7; i++) { const d = cellDate(i); cells.push({ date: d, day: Number(d.slice(8)), out: d.slice(0, 7) !== ym, today: d === nowKey, items: [] }); }
  const idx = new Map(cells.map((c, i) => [c.date, i]));
  items.forEach((it) => {
    let k = dayKey(it.start_at); const last = dayKey(it.end_at || it.start_at);
    for (let guard = 0; guard < 40 && k <= last; guard++) {
      if (idx.has(k)) cells[idx.get(k)].items.push(it);
      k = new Date(new Date(k + 'T12:00:00Z').getTime() + 86400000).toISOString().slice(0, 10);
    }
  });
  const weeks = []; for (let i = 0; i < weeksN; i++) weeks.push(cells.slice(i * 7, i * 7 + 7));
  const shift = (n) => { const d = new Date(Date.UTC(y, m - 1 + n, 1, 12)); return d.toISOString().slice(0, 7); };
  const inMonth = items.filter((it) => dayKey(it.start_at).slice(0, 7) === ym || dayKey(it.end_at || it.start_at).slice(0, 7) === ym);
  const monthName = new Date(Date.UTC(y, m - 1, 1, 12)).toLocaleDateString(isEn(req) ? 'en-GB' : 'id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  await renderLeafX(req, res, 'public/calendar', { weeks, ym, prev: shift(-1), next: shift(1), monthName, flt: { tipe, tampil: mode }, list: inMonth, types: Object.keys(EVT_TYPE_BADGE), typeBadge: EVT_TYPE_BADGE, todayYm: nowKey.slice(0, 7) });
});
const icsHandler = h(async (req, res) => {
  const items = await calendarItems(new Date(Date.now() - 30 * 86400000), new Date(Date.now() + 400 * 86400000), '');
  const fmt = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KPMAI UIKA//ID', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Kegiatan KPMAI UIKA'];
  items.forEach((e) => {
    lines.push('BEGIN:VEVENT', `UID:kpmai-${e.id}@uika-bogor.ac.id`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(e.start_at)}`, `DTEND:${fmt(e.end_at || new Date(new Date(e.start_at).getTime() + 3600000))}`,
      `SUMMARY:${util.icsEscape(e.title_id)}`, `LOCATION:${util.icsEscape(e.location || '')}`, `URL:${res.locals.baseUrl}${e.href}`, 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  res.type('text/calendar; charset=utf-8').send(lines.join('\r\n'));
});
router.get(`${K}/kalender.ics`, icsHandler);

leaf(P(6, 1), async (req, res) => {
  const jenis = ['berita', 'pengumuman'].includes(str(req.query.jenis, 12)) ? str(req.query.jenis, 12) : '';
  const per = 9; const page = Math.max(1, intOr(req.query.page, 1));
  const total = (await one(`SELECT count(*)::int AS n FROM news WHERE published ${jenis ? 'AND kind = $1' : ''}`, jenis ? [jenis] : [])).n;
  const pg = pager(total, page, per);
  const rows = await many(`SELECT * FROM news WHERE published ${jenis ? 'AND kind = $1' : ''} ORDER BY pinned DESC, published_at DESC LIMIT ${per} OFFSET ${(pg.page - 1) * per}`, jenis ? [jenis] : []);
  const upcoming = await many(`SELECT slug, type, title_id, title_en, start_at FROM events WHERE published AND COALESCE(end_at, start_at) >= now() ORDER BY start_at LIMIT 5`);
  await renderLeafX(req, res, 'public/news', { rows, pg, flt: { jenis }, upcoming });
});
router.get(`${P(6, 1)}/:slug`, h(async (req, res, next) => {
  const n = await one('SELECT * FROM news WHERE slug = $1 AND published', [req.params.slug]);
  if (!n) return next();
  const L = isEn(req);
  res.render('public/news-detail', { n, title: (L && n.title_en) || n.title_id, lead: '', crumbs: crumbsTo(L, P(6, 1), (L && n.title_en) || n.title_id), metaDescription: (L && n.summary_en) || n.summary_id || '' });
}));

leaf(P(6, 2), async (req, res) => {
  const base = `FROM events e WHERE e.published AND e.type IN ('workshop','sosialisasi','pelatihan')`;
  const reg = `(SELECT count(*) FROM event_registrations r WHERE r.event_id = e.id AND r.status <> 'batal')::int AS registered`;
  const [upcoming, past] = await Promise.all([
    many(`SELECT e.*, ${reg} ${base} AND COALESCE(e.end_at, e.start_at) >= now() ORDER BY e.start_at`),
    many(`SELECT e.*, ${reg} ${base} AND COALESCE(e.end_at, e.start_at) < now() ORDER BY e.start_at DESC LIMIT 9`),
  ]);
  await renderLeafX(req, res, 'public/workshops', { upcoming, past });
});
async function loadEvent(slug) {
  return one(`SELECT e.*, (SELECT count(*) FROM event_registrations r WHERE r.event_id = e.id AND r.status <> 'batal')::int AS registered FROM events e WHERE e.slug = $1 AND e.published`, [slug]);
}
router.get(`${K}/kegiatan/:slug`, h(async (req, res, next) => {
  const e = await loadEvent(req.params.slug);
  if (!e) return next();
  const L = isEn(req);
  const kode = str(req.query.kode, 20).toUpperCase();
  const found = kode ? await one('SELECT reg_code, name, status FROM event_registrations WHERE reg_code = $1 AND event_id = $2', [kode, e.id]) : null;
  res.render('public/event-detail', { e, found, form: {}, errors: [], title: (L && e.title_en) || e.title_id, lead: '', crumbs: crumbsTo(L, P(6, 0), (L && e.title_en) || e.title_id), metaDescription: (L && e.description_en) || e.description_id || '' });
}));
router.get(`${K}/kegiatan/:slug/ics`, h(async (req, res, next) => {
  const e = await loadEvent(req.params.slug);
  if (!e) return next();
  const fmt = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KPMAI UIKA//ID', 'BEGIN:VEVENT', `UID:kpmai-event-${e.id}@uika-bogor.ac.id`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(e.start_at)}`, `DTEND:${fmt(e.end_at || new Date(new Date(e.start_at).getTime() + 3600000))}`,
    `SUMMARY:${util.icsEscape(e.title_id)}`, `LOCATION:${util.icsEscape(e.location || e.online_url || '')}`, 'END:VEVENT', 'END:VCALENDAR'];
  res.type('text/calendar; charset=utf-8').set('Content-Disposition', `attachment; filename="${e.slug}.ics"`).send(lines.join('\r\n'));
}));
router.post(`${K}/kegiatan/:slug/daftar`, formLimiter, h(async (req, res, next) => {
  const e = await loadEvent(req.params.slug);
  if (!e) return next();
  const L = isEn(req); const t = (a, b) => (L ? b : a);
  const back = util.u(`${K}/kegiatan/${e.slug}`);
  if (str(req.body.website)) { req.flash('success', t('Pendaftaran diterima.', 'Registration received.')); return res.redirect(back); } // honeypot
  const form = { name: str(req.body.name, 120), email: str(req.body.email, 160).toLowerCase(), phone: str(req.body.phone, 30), affiliation: str(req.body.affiliation, 160) };
  const errors = [];
  if (!e.registration_open) errors.push(t('Pendaftaran untuk kegiatan ini tidak dibuka.', 'Registration is not open for this event.'));
  if (new Date(e.end_at || e.start_at) < new Date()) errors.push(t('Kegiatan sudah berlalu.', 'This event has already ended.'));
  if (form.name.length < 3) errors.push(t('Nama wajib diisi (min. 3 karakter).', 'Name is required (min. 3 characters).'));
  if (!isEmail(form.email)) errors.push(t('Email tidak valid.', 'Invalid email.'));
  if (form.phone && !/^[0-9+\-\s]{8,20}$/.test(form.phone)) errors.push(t('Nomor telepon tidak valid.', 'Invalid phone number.'));
  const fail = (code) => res.status(code).render('public/event-detail', { e, found: null, form, errors, title: (L && e.title_en) || e.title_id, lead: '', crumbs: crumbsTo(L, P(6, 0), (L && e.title_en) || e.title_id) });
  if (errors.length) return fail(422);
  let code = null; let state = 'ok';
  for (let k = 0; k < 5 && !code; k++) {
    const c = util.randomCode(7, 'REG');
    try {
      state = await tx(async (cl) => {
        const ev = (await cl.query('SELECT id, quota FROM events WHERE id = $1 FOR UPDATE', [e.id])).rows[0];
        const n = (await cl.query(`SELECT count(*)::int AS n FROM event_registrations WHERE event_id = $1 AND status <> 'batal'`, [e.id])).rows[0].n;
        if (ev.quota !== null && n >= ev.quota) return 'full';
        if ((await cl.query(`SELECT 1 FROM event_registrations WHERE event_id = $1 AND lower(email) = $2 AND status <> 'batal'`, [e.id, form.email])).rows.length) return 'dup';
        await cl.query('INSERT INTO event_registrations (event_id, name, email, phone, affiliation, reg_code) VALUES ($1,$2,$3,$4,$5,$6)', [e.id, form.name, form.email, form.phone || null, form.affiliation || null, c]);
        return 'ok';
      });
      code = c;
    } catch (err) { if (err.code === '23505' && /event_reg_unique/.test(err.constraint || '')) { state = 'dup'; break; } if (err.code !== '23505') throw err; }
    if (state !== 'ok') break;
  }
  if (state === 'full') { errors.push(t('Kuota pendaftaran sudah penuh.', 'Registration quota is full.')); return fail(422); }
  if (state === 'dup') { errors.push(t('Email ini sudah terdaftar pada kegiatan ini.', 'This email is already registered for this event.')); return fail(422); }
  req.flash('success', t(`Pendaftaran berhasil. Simpan kode Anda: ${code}`, `Registration successful. Keep your code: ${code}`));
  res.redirect(`${back}?kode=${code}`);
}));

docLeaf(P(6, 3), ['materi', 'publikasi'], { group: 'kind' });
leaf(P(6, 4), async (req, res) => {
  const lingkup = ['nasional', 'internasional'].includes(str(req.query.lingkup, 14)) ? str(req.query.lingkup, 14) : '';
  const rows = await many(`SELECT * FROM benchmarks WHERE published ${lingkup ? 'AND scope = $1' : ''} ORDER BY held_on DESC NULLS LAST, id DESC`, lingkup ? [lingkup] : []);
  await renderLeafX(req, res, 'public/benchmarks', { rows, flt: { lingkup } });
});
leaf(P(6, 5), async (req, res) => {
  const items = await many(`SELECT g.*, e.slug AS event_slug FROM gallery_items g LEFT JOIN events e ON e.id = g.event_id WHERE g.published ORDER BY g.taken_on DESC NULLS LAST, g.sort, g.id DESC`);
  const albums = {};
  items.forEach((i) => { const k = i.album || (isEn(req) ? 'Other' : 'Lainnya'); (albums[k] = albums[k] || []).push(i); });
  await renderLeafX(req, res, 'public/gallery', { albums });
});

// ------------------------------------------------------------------ LAYANAN & PENGADUAN
async function formRefs() {
  const [units, prodi] = await Promise.all([
    many(`SELECT id, COALESCE(code, name_id) AS name FROM units WHERE published ORDER BY sort, id`),
    many(`SELECT p.id, p.level || ' ' || p.name AS name, COALESCE(u.code, u.name_id) AS unit_name FROM prodi p JOIN units u ON u.id = p.unit_id WHERE p.active ORDER BY u.sort, p.name`),
  ]);
  return { units, prodi };
}
function serviceLeaf(path, kinds) {
  leaf(path, async (req, res) => {
    const kode = str(req.query.kode, 20).toUpperCase(); const email = str(req.query.email, 160).toLowerCase();
    let tracking = null; let trackMiss = false;
    if (kode && email) {
      tracking = await one(`SELECT code, kind, subject, status, reply, created_at, updated_at FROM service_requests WHERE code = $1 AND lower(email) = $2 AND kind = ANY($3)`, [kode, email, kinds]);
      trackMiss = !tracking;
    }
    await renderLeafX(req, res, 'public/request', { kinds, form: {}, errors: [], tracking, trackMiss, flt: { kode, email }, ...(await formRefs()) });
  });
  router.get(path, lookupLimiter); // pembatas untuk pelacakan (dipasang sebelum handler lewat urutan router di bawah)
  router.post(path, formLimiter, h(async (req, res) => {
    const L = isEn(req); const t = (a, b) => (L ? b : a);
    if (str(req.body.website)) { req.flash('success', t('Permohonan diterima.', 'Request received.')); return res.redirect(util.u(path)); }
    const form = { kind: str(req.body.kind, 30), name: str(req.body.name, 120), email: str(req.body.email, 160).toLowerCase(), phone: str(req.body.phone, 30), unit_id: intOr(req.body.unit_id), prodi_id: intOr(req.body.prodi_id),
      subject: str(req.body.subject, 160), details: str(req.body.details, 3000), preferred_date: str(req.body.preferred_date, 10) };
    const errors = [];
    if (!kinds.includes(form.kind)) errors.push(t('Pilih jenis permohonan.', 'Select a request type.'));
    if (form.name.length < 3) errors.push(t('Nama wajib diisi.', 'Name is required.'));
    if (!isEmail(form.email)) errors.push(t('Email tidak valid.', 'Invalid email.'));
    if (form.phone && !/^[0-9+\-\s]{8,20}$/.test(form.phone)) errors.push(t('Nomor telepon tidak valid.', 'Invalid phone number.'));
    if (form.subject.length < 5) errors.push(t('Perihal wajib diisi (min. 5 karakter).', 'Subject is required (min. 5 characters).'));
    if (form.details.length < 20) errors.push(t('Uraian kebutuhan minimal 20 karakter.', 'Please describe your need (min. 20 characters).'));
    if (form.preferred_date && !/^\d{4}-\d{2}-\d{2}$/.test(form.preferred_date)) errors.push(t('Tanggal tidak valid.', 'Invalid date.'));
    if (errors.length) return res.status(422).render('public/request', { ...(await rl(req, res, path)), kinds, form, errors, tracking: null, trackMiss: false, flt: { kode: '', email: '' }, ...(await formRefs()) });
    let code = null;
    for (let k = 0; k < 5 && !code; k++) {
      const c = util.randomCode(7, 'REQ');
      try {
        await query(`INSERT INTO service_requests (code, kind, name, email, phone, unit_id, prodi_id, subject, details, preferred_date) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [c, form.kind, form.name, form.email, form.phone || null, form.unit_id || null, form.prodi_id || null, form.subject, form.details, form.preferred_date || null]);
        code = c;
      } catch (err) { if (err.code !== '23505') throw err; }
    }
    req.flash('success', t(`Permohonan terkirim. Kode pelacakan Anda: ${code}. Simpan kode ini bersama email Anda untuk melihat status.`, `Request sent. Your tracking code: ${code}. Keep it together with your email to check the status.`));
    res.redirect(util.u(path));
  }));
}
// bantuan: data judul/crumb saat render ulang dari POST
async function rl(req, res, path) {
  const L = isEn(req); const hit = sitemap.flatMap((s) => s.children).find((c) => c.path === path);
  const page = await one('SELECT * FROM pages WHERE slug = $1 AND published', [path.replace(/^\//, '')]);
  return { page, slug: path.replace(/^\//, ''), title: page ? ((L && page.title_en) || page.title_id) : hit.title[L ? 1 : 0], lead: hit.desc[L ? 1 : 0], crumbs: crumbsTo(L, path) };
}
serviceLeaf(P(7, 0), ['pendampingan_akreditasi', 'pendampingan_audit']);
serviceLeaf(P(7, 1), ['validasi_dokumen', 'surat_keterangan_mutu']);

leaf(P(7, 2), async (req, res) => {
  const agg = await one(`SELECT count(*)::int AS n, round(avg(speed), 2)::float AS speed, round(avg(clarity), 2)::float AS clarity, round(avg(friendliness), 2)::float AS friendliness, round(avg(usefulness), 2)::float AS usefulness,
      round(avg((speed + clarity + friendliness + usefulness) / 4.0), 2)::float AS overall FROM satisfaction_responses`);
  const bySvc = await many(`SELECT service, count(*)::int AS n, round(avg((speed + clarity + friendliness + usefulness) / 4.0), 2)::float AS overall FROM satisfaction_responses GROUP BY service ORDER BY service`);
  await renderLeafX(req, res, 'public/survey', { agg, bySvc, form: {}, errors: [] });
});
router.post(P(7, 2), formLimiter, h(async (req, res) => {
  const L = isEn(req); const t = (a, b) => (L ? b : a);
  if (str(req.body.website)) { req.flash('success', t('Terima kasih atas penilaian Anda.', 'Thank you for your feedback.')); return res.redirect(util.u(P(7, 2))); }
  const rate = (v) => { const n = intOr(v); return n >= 1 && n <= 5 ? n : null; };
  const form = { respondent: str(req.body.respondent, 12), service: str(req.body.service, 12), speed: rate(req.body.speed), clarity: rate(req.body.clarity), friendliness: rate(req.body.friendliness), usefulness: rate(req.body.usefulness), comment: str(req.body.comment, 500) };
  const errors = [];
  if (!['dosen', 'tendik', 'mahasiswa', 'mitra', 'lainnya'].includes(form.respondent)) errors.push(t('Pilih kategori responden.', 'Select a respondent category.'));
  if (!['pendampingan', 'validasi', 'ami', 'dokumen', 'umum'].includes(form.service)) errors.push(t('Pilih layanan yang dinilai.', 'Select the service you are rating.'));
  if ([form.speed, form.clarity, form.friendliness, form.usefulness].includes(null)) errors.push(t('Isi keempat penilaian (1–5).', 'Please fill all four ratings (1–5).'));
  if (errors.length) {
    const agg = await one(`SELECT count(*)::int AS n, round(avg(speed), 2)::float AS speed, round(avg(clarity), 2)::float AS clarity, round(avg(friendliness), 2)::float AS friendliness, round(avg(usefulness), 2)::float AS usefulness, round(avg((speed + clarity + friendliness + usefulness) / 4.0), 2)::float AS overall FROM satisfaction_responses`);
    return res.status(422).render('public/survey', { ...(await rl(req, res, P(7, 2))), agg, bySvc: [], form, errors });
  }
  await query('INSERT INTO satisfaction_responses (respondent, service, speed, clarity, friendliness, usefulness, comment) VALUES ($1,$2,$3,$4,$5,$6,$7)', [form.respondent, form.service, form.speed, form.clarity, form.friendliness, form.usefulness, form.comment || null]);
  req.flash('success', t('Terima kasih. Penilaian Anda telah tersimpan.', 'Thank you. Your feedback has been saved.'));
  res.redirect(util.u(P(7, 2)));
}));

leaf(P(7, 3), async (req, res) => {
  const kode = str(req.query.kode, 20).toUpperCase();
  const tracking = kode ? await one('SELECT code, category, status, public_reply, created_at, updated_at FROM whistle_reports WHERE code = $1', [kode]) : null;
  const { units } = await formRefs();
  await renderLeafX(req, res, 'public/whistle', { tracking, trackMiss: !!kode && !tracking, flt: { kode }, units, form: {}, errors: [] });
});
router.get(P(7, 3), lookupLimiter);
router.post(P(7, 3), formLimiter, h(async (req, res) => {
  const L = isEn(req); const t = (a, b) => (L ? b : a);
  if (str(req.body.website)) { req.flash('success', t('Laporan diterima.', 'Report received.')); return res.redirect(util.u(P(7, 3))); }
  const anon = !!req.body.anonim;
  const form = { category: str(req.body.category, 24), unit_id: intOr(req.body.unit_id), occurred_on: str(req.body.occurred_on, 10), description: str(req.body.description, 4000), evidence_url: str(req.body.evidence_url, 300),
    reporter_name: anon ? '' : str(req.body.reporter_name, 120), reporter_contact: anon ? '' : str(req.body.reporter_contact, 160), anonim: anon };
  const errors = [];
  if (!['pelanggaran_mutu', 'pelanggaran_etik', 'kecurangan_dokumen', 'aspirasi', 'lainnya'].includes(form.category)) errors.push(t('Pilih kategori laporan.', 'Select a report category.'));
  if (form.description.length < 20) errors.push(t('Uraian minimal 20 karakter.', 'Description must be at least 20 characters.'));
  if (form.occurred_on && !/^\d{4}-\d{2}-\d{2}$/.test(form.occurred_on)) errors.push(t('Tanggal kejadian tidak valid.', 'Invalid date.'));
  if (form.evidence_url && !/^https?:\/\/\S+$/i.test(form.evidence_url)) errors.push(t('Tautan bukti harus berupa URL http(s).', 'Evidence link must be an http(s) URL.'));
  if (errors.length) { const { units } = await formRefs(); return res.status(422).render('public/whistle', { ...(await rl(req, res, P(7, 3))), tracking: null, trackMiss: false, flt: { kode: '' }, units, form, errors }); }
  let code = null;
  for (let k = 0; k < 5 && !code; k++) {
    const c = util.randomCode(8, 'WB');
    try {
      await query(`INSERT INTO whistle_reports (code, category, unit_id, occurred_on, description, evidence_url, reporter_name, reporter_contact) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [c, form.category, form.unit_id || null, form.occurred_on || null, form.description, form.evidence_url || null, form.reporter_name || null, form.reporter_contact || null]);
      code = c;
    } catch (err) { if (err.code !== '23505') throw err; }
  }
  req.flash('success', t(`Laporan diterima. SIMPAN kode ini untuk memantau tindak lanjut: ${code}. Kami tidak dapat menampilkannya lagi.`, `Report received. KEEP this code to follow up: ${code}. It cannot be shown again.`));
  res.redirect(util.u(P(7, 3)));
}));

leaf(P(7, 4), async (req, res) => {
  const aud = ['umum', 'auditee', 'auditor', 'akreditasi'].includes(str(req.query.untuk, 12)) ? str(req.query.untuk, 12) : '';
  const rows = await many(`SELECT * FROM faqs WHERE published ${aud ? 'AND audience = $1' : ''} ORDER BY audience, sort, id`, aud ? [aud] : []);
  await renderLeafX(req, res, 'public/faq', { rows, flt: { untuk: aud } });
});

// ------------------------------------------------------------------ KONTAK & PETA SITUS
leaf(P(8, 0), async (req, res) => { await renderLeafX(req, res, 'public/contact', {}); });
leaf(P(8, 1), async (req, res) => { await renderLeafX(req, res, 'public/sitemap-html', {}); });

// ------------------------------------------------------------------ halaman CMS generik + hub
const pageHandler = h(async (req, res) => renderLeaf(req, res, 'public/page', {}));
leaves.forEach((l) => router.get(l.path, custom[l.path] || pageHandler));
sitemap.forEach((s) => {
  router.get(s.path, (req, res) => {
    const L = isEn(req);
    res.render('public/hub', { sec: s, title: s.title[L ? 1 : 0], lead: s.desc[L ? 1 : 0], crumbs: [crumbHome(L), { label: s.title[L ? 1 : 0] }] });
  });
});

module.exports = router;
