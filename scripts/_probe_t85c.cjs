const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const s = new Date(2026, 10, 20, 12, 45, 0).getTime() / 1000, e = new Date(2026, 10, 20, 12, 52, 0).getTime() / 1000;
const rows = db.prepare("SELECT id,timestamp,role,content FROM messages WHERE timestamp>=? AND timestamp<? AND length(content)>60 ORDER BY timestamp").all(s, e);
for (const r of rows) {
  console.log('==== #' + r.id, t8(r.timestamp), r.role, 'len', String(r.content).length);
  if (String(r.content).startsWith('[CONTEXT COMPACTION')) continue;
  console.log(String(r.content).slice(0, 700));
}
