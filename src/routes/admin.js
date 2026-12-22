const express = require('express');
const { many, one } = require('../db');
const util = require('../util');
const { createCrud } = require('../admin/crud');
const { resources, menuFor } = require('../admin/resources');
const { qualityStats, prodiAccreditation, CURRENT } = require('../quality');
const { h, str } = require('./helpers');

const router = express.Router();
const BASE = util.u('/admin');
router.use((req, res, next) => { res.locals.layout = 'layouts/dashboard'; res.locals.nav = 'admin'; res.locals.adminMenu = menuFor(req.user.role); res.locals.adminBase = BASE; next(); });
const editorUp = (req, res, next) => (['admin', 'editor'].includes(req.user.role) ? next() : res.status(403).render('error', { layout: 'layouts/public', code: 403, message: 'Peran Pimpinan hanya dapat melihat dasbor dan laporan mutu.' }));
const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).render('error', { layout: 'layouts/public', code: 403, message: 'Halaman ini hanya untuk Admin KPMAI.' }));

// ------------------------------------------------------------------ ringkasan
router.get('/', h(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const [kpi, inbox, upcoming, expiring, openFindings, recentAudit] = await Promise.all([
    qualityStats(),
    one(`SELECT (SELECT count(*) FROM service_requests WHERE status = 'baru')::int AS requests,
                (SELECT count(*) FROM service_requests WHERE status = 'diproses')::int AS requests_open,
                ${isAdmin ? "(SELECT count(*) FROM whistle_reports WHERE status IN ('diterima','verifikasi'))::int" : 'NULL'} AS whistle,
                (SELECT count(*) FROM satisfaction_responses)::int AS survey`),
    many(`SELECT title_id AS title, start_at, 'event' AS src, slug FROM events WHERE start_at >= now() ORDER BY start_at LIMIT 6`),
    many(`SELECT a.id, a.body, a.rank, a.valid_until, COALESCE(p.level || ' ' || p.name, 'Institusi') AS subject FROM accreditations a LEFT JOIN prodi p ON p.id = a.prodi_id
          WHERE a.valid_until IS NOT NULL AND a.valid_until BETWEEN CURRENT_DATE AND CURRENT_DATE + 365 ORDER BY a.valid_until LIMIT 8`),
    many(`SELECT f.id, f.category, f.status, f.due_date, COALESCE(p.level || ' ' || p.name, u.name_id) AS auditee FROM ami_findings f JOIN ami_audits au ON au.id = f.audit_id
          LEFT JOIN prodi p ON p.id = au.prodi_id LEFT JOIN units u ON u.id = au.unit_id WHERE f.status IN ('terbuka','rtl_diajukan') AND f.due_date IS NOT NULL AND f.due_date < CURRENT_DATE ORDER BY f.due_date LIMIT 8`),
    isAdmin ? many(`SELECT l.*, u.name AS user_name FROM audit_log l LEFT JOIN users u ON u.id = l.user_id ORDER BY l.id DESC LIMIT 8`) : [],
  ]);
  res.render('admin/home', { title: 'Ringkasan', kpi, inbox, upcoming, expiring, openFindings, recentAudit, isAdmin });
}));

// ------------------------------------------------------------------ laporan mutu (cetak/CSV) - semua peran admin
async function reportData() {
  const kpi = await qualityStats();
  const rows = await prodiAccreditation();
  const periods = await many(`SELECT per.*, (SELECT count(*) FROM ami_audits a WHERE a.period_id = per.id AND a.status <> 'batal')::int AS audits,
      (SELECT count(*) FROM ami_audits a WHERE a.period_id = per.id AND a.status = 'selesai')::int AS done,
      (SELECT count(*) FROM ami_findings f JOIN ami_audits a ON a.id = f.audit_id WHERE a.period_id = per.id)::int AS findings,
      (SELECT count(*) FROM ami_findings f JOIN ami_audits a ON a.id = f.audit_id WHERE a.period_id = per.id AND f.status IN ('terverifikasi','ditutup'))::int AS closed
    FROM ami_periods per ORDER BY per.year DESC, per.start_date DESC NULLS LAST`);
  return { kpi, rows, periods };
}
router.get('/laporan-mutu', h(async (req, res) => {
  const d = await reportData();
  res.render('admin/report', { title: 'Laporan Mutu', ...d, print: false });
}));
router.get('/laporan-mutu/cetak', h(async (req, res) => {
  const d = await reportData();
  res.render('admin/report', { layout: 'layouts/print', title: 'Laporan Mutu KPMAI', ...d, print: true });
}));
router.get('/laporan-mutu/akreditasi.csv', h(async (req, res) => {
  const { rows } = await reportData();
  const out = rows.map((r) => ({ Fakultas: r.unit_code, 'Program studi': `${r.level} ${r.name}`, 'Lembaga akreditasi': r.body || r.accreditor || '', Peringkat: r.rank || 'belum tercatat', 'Nomor SK': r.sk_number || '', 'Berlaku sampai': r.valid_until || '', Terverifikasi: r.verified ? 'ya' : 'tidak' }));
  res.type('text/csv; charset=utf-8').set('Content-Disposition', `attachment; filename="status-akreditasi-${new Date().toISOString().slice(0, 10)}.csv"`).send(util.toCsv(out, Object.keys(out[0] || {})));
}));

// ------------------------------------------------------------------ jejak audit (admin)
router.get('/audit', adminOnly, h(async (req, res) => {
  const act = str(req.query.aksi, 20);
  const rows = await many(`SELECT l.*, u.name AS user_name FROM audit_log l LEFT JOIN users u ON u.id = l.user_id ${act ? 'WHERE l.action = $1' : ''} ORDER BY l.id DESC LIMIT 300`, act ? [act] : []);
  res.render('admin/audit', { title: 'Jejak Audit', rows, act });
}));

// ------------------------------------------------------------------ CMS (admin & editor)
router.use('/konten', editorUp, createCrud({ resources, base: BASE + '/konten', nav: 'admin', canExport: true }));

module.exports = router;
