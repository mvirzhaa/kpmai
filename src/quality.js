// Perhitungan KPI mutu (dipakai beranda publik, dasbor admin & laporan). Semua angka bersifat indikatif dan dihitung dari data CMS.
const { one, many } = require('./db');

const CURRENT = `(a.valid_until IS NULL OR a.valid_until >= CURRENT_DATE)`;

async function qualityStats() {
  const prodi = await one(`SELECT count(*)::int AS total FROM prodi WHERE active`);
  const top = await one(`SELECT count(DISTINCT a.prodi_id)::int AS n FROM accreditations a JOIN prodi p ON p.id = a.prodi_id
      WHERE a.published AND a.scope = 'prodi' AND p.active AND ${CURRENT} AND a.rank IN ('unggul','baik_sekali')`);
  const accredited = await one(`SELECT count(DISTINCT a.prodi_id)::int AS n FROM accreditations a JOIN prodi p ON p.id = a.prodi_id
      WHERE a.published AND a.scope = 'prodi' AND p.active AND ${CURRENT} AND a.rank IN ('unggul','baik_sekali','baik','sementara')`);
  // periode AMI acuan: yang berjalan, jika tidak ada maka yang terbaru
  const period = await one(`SELECT * FROM ami_periods WHERE published ORDER BY (status = 'berjalan') DESC, year DESC, start_date DESC NULLS LAST, id DESC LIMIT 1`);
  let ami = { period: null, targets: 0, scheduled: 0, done: 0, pct: null };
  if (period) {
    const targets = await one(`SELECT ((SELECT count(*) FROM prodi WHERE active) + (SELECT count(*) FROM units WHERE auditable AND published))::int AS n`);
    const sc = await one(`SELECT count(DISTINCT COALESCE('p' || prodi_id, 'u' || unit_id))::int AS scheduled,
        count(DISTINCT COALESCE('p' || prodi_id, 'u' || unit_id)) FILTER (WHERE status = 'selesai')::int AS done
      FROM ami_audits WHERE period_id = $1 AND status <> 'batal'`, [period.id]);
    ami = { period, targets: targets.n, scheduled: sc.scheduled, done: sc.done, pct: targets.n ? Math.round((sc.done / targets.n) * 1000) / 10 : null, scheduledPct: targets.n ? Math.round((sc.scheduled / targets.n) * 1000) / 10 : null };
  }
  const fnd = await one(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status IN ('terverifikasi','ditutup'))::int AS closed FROM ami_findings`);
  const docs = await one(`SELECT count(*)::int AS n FROM documents WHERE published AND status = 'berlaku'`);
  return {
    prodiTotal: prodi.total, prodiTop: top.n, prodiTopPct: prodi.total ? Math.round((top.n / prodi.total) * 1000) / 10 : null,
    prodiAccredited: accredited.n, ami, findingsTotal: fnd.total, findingsClosed: fnd.closed,
    findingsPct: fnd.total ? Math.round((fnd.closed / fnd.total) * 1000) / 10 : null, docsActive: docs.n,
  };
}

// peringkat terbaik yang masih berlaku untuk tiap prodi (dipakai halaman prodi, LAM, akreditasi nasional)
async function prodiAccreditation() {
  return many(`SELECT p.id, p.name, p.level, p.accreditor, u.id AS unit_id, COALESCE(u.code, u.name_id) AS unit_code, u.name_id AS unit_name, u.name_en AS unit_name_en, u.kind AS unit_kind,
      a.rank, a.body, a.sk_number, a.valid_until, a.verified
    FROM prodi p JOIN units u ON u.id = p.unit_id
    LEFT JOIN LATERAL (SELECT * FROM accreditations a WHERE a.prodi_id = p.id AND a.scope = 'prodi' AND a.published AND ${CURRENT}
      ORDER BY CASE a.rank WHEN 'unggul' THEN 0 WHEN 'baik_sekali' THEN 1 WHEN 'baik' THEN 2 WHEN 'sementara' THEN 3 ELSE 4 END, a.valid_until DESC NULLS FIRST LIMIT 1) a ON true
    WHERE p.active ORDER BY u.sort, u.id, p.level, p.name`);
}

module.exports = { qualityStats, prodiAccreditation, CURRENT };
