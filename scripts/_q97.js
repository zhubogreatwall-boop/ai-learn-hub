const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
const cols = db.prepare('PRAGMA table_info(cron_jobs)').all().map(c => c.name);
console.log('COLS', cols.join(','));
const rows = db.prepare('SELECT * FROM cron_jobs').all();
for (const r of rows) {
  const o = {};
  for (const k of ['name', 'schedule_json', 'last_run_status', 'consecutive_errors', 'last_run_ms', 'last_delivered', 'enabled']) if (k in r) o[k] = r[k];
  console.log(JSON.stringify(o));
}
db.close();
const f = 'D:/hermes/logs/errors.log';
const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean);
const d21 = lines.filter(l => l.startsWith('2026-10-21'));
console.log('10-21 lines:', d21.length);
d21.slice(0, 20).forEach(l => console.log(l.slice(0, 300)));
