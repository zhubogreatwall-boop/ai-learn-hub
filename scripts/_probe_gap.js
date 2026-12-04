const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const out = {};
const start = new Date('2026-10-30T00:00:00+08:00').getTime() / 1000;
const end = new Date('2026-10-31T03:20:00+08:00').getTime() / 1000;
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare(`SELECT id, role, timestamp, substr(coalesce(content,''),1,200) content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp, id`).all(start, end);
// long gaps between consecutive rows
out.gaps = [];
for (let i = 1; i < rows.length; i++) {
  const d = rows[i].timestamp - rows[i - 1].timestamp;
  if (d >= 300) out.gaps.push({ from: new Date(rows[i - 1].timestamp * 1000).toISOString(), to: new Date(rows[i].timestamp * 1000).toISOString(), sec: Math.round(d), prevRole: rows[i - 1].role, nextRole: rows[i].role, prevHead: rows[i - 1].content.slice(0, 80), nextHead: rows[i].content.slice(0, 80) });
}
out.firstTs = rows.length ? new Date(rows[0].timestamp * 1000).toISOString() : null;
out.lastTs = rows.length ? new Date(rows[rows.length - 1].timestamp * 1000).toISOString() : null;
out.lastRow = rows.length ? rows[rows.length - 1] : null;
// distinct content duplicates among user rows (same head)
out.last20 = rows.slice(-20).map(r => ({ id: r.id, role: r.role, t: new Date(r.timestamp * 1000).toISOString(), head: r.content.replace(/\s+/g, ' ').slice(0, 120) }));
db.close();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_gap_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('gaps', out.gaps.length, 'first', out.firstTs, 'last', out.lastTs);
