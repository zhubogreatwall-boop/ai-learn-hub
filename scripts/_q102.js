const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all();
const out = { tables: tables.map(t => t.name) };
for (const t of out.tables) {
  if (!/cron|run|job/i.test(t)) continue;
  out[t] = db.prepare(`PRAGMA table_info(${t})`).all().map(c => c.name);
}
db.close();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_q102_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');
