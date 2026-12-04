const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const j = JSON.parse(fs.readFileSync('D:/hermes/cron/jobs.json', 'utf8'));
const arr = Array.isArray(j) ? j : j.jobs || [];
console.log('hermes jobs:', arr.length);
for (const x of arr) console.log(JSON.stringify(x).slice(0, 800));

const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`).all().map((r) => r.name);
console.log('\nOC TABLES:', tables.join(','));
for (const t of tables) {
  if (!/cron|job|run|exec|task|message|session/i.test(t)) continue;
  try {
    const c = db.prepare(`SELECT COUNT(*) n FROM "${t}"`).get();
    console.log('->', t, 'rows', c.n);
  } catch (e) { console.log('->', t, 'ERR', e.message); }
}
db.close();
