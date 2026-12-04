const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const s = Math.floor(new Date('2026-10-29T03:00:00+08:00').getTime() / 1000);
const rows = db.prepare(`SELECT id, role, session_id, tool_name, timestamp, substr(coalesce(content,''),1,120) content FROM messages WHERE timestamp >= ? ORDER BY timestamp, id`).all(s);
const out = { n: rows.length, first: rows[0], lastRow: rows[rows.length - 1] };
out.spread = rows.map(r => ({ id: r.id, t: new Date(r.timestamp * 1000).toISOString(), role: r.role, tool: r.tool_name || null }));
out.gaps = [];
for (let i = 1; i < rows.length; i++) {
  const d = rows[i].timestamp - rows[i - 1].timestamp;
  if (d >= 120) out.gaps.push({ sec: Math.round(d), from: new Date(rows[i - 1].timestamp * 1000).toISOString(), to: new Date(rows[i].timestamp * 1000).toISOString(), prev: rows[i - 1].role + ':' + rows[i - 1].content.replace(/\s+/g, ' ').slice(0, 60), next: rows[i].role + ':' + rows[i].content.replace(/\s+/g, ' ').slice(0, 60) });
}
const dup = {};
rows.filter(r => r.role === 'user').forEach(r => { const k = r.content.slice(0, 40); dup[k] = (dup[k] || 0) + 1; });
out.dupUser = Object.entries(dup).filter(([, v]) => v > 1).map(([k, v]) => ({ k, v }));
out.userCount = rows.filter(r => r.role === 'user').length;
db.close();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_spread_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('rows', out.n, 'user', out.userCount, 'gaps', out.gaps.length);
