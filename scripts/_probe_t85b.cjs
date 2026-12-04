const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const out = [];
const s = new Date(2026, 10, 20, 12, 45, 0).getTime() / 1000, e = new Date(2026, 10, 20, 13, 0, 0).getTime() / 1000;
const rows = db.prepare("SELECT id,timestamp,role,content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp").all(s, e);
for (const r of rows) {
  const c = String(r.content || '');
  out.push(`== ${r.id} ${t8(r.timestamp)} ${r.role} len=${c.length}`);
  if (c.startsWith('[CONTEXT COMPACTION')) out.push(c.slice(0, 6000));
}
// also a few specific assistant messages needed for tech section
fs.writeFileSync(__dirname + '/_t85_compact.txt', out.join('\n'), 'utf8');
console.log('rows', rows.length);
