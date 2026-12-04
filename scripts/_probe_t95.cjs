// T-95 取证探针：窗口 2026-12-01 03:00 -> 2026-12-02 03:00（本地）
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const start = Date.UTC(2026, 11, 1, 3, 0, 0) / 1000 - 8 * 3600; // local 03:00
const end = start + 86400;
const q = (s, ...a) => db.prepare(s).all(...a);

const rows = q(`SELECT id, session_id, role, content, timestamp FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC`, start, end);
const out = [];
out.push(`WINDOW ${t8(start)} -> ${t8(end)}  rows=${rows.length}`);
const byRole = {};
const bySess = {};
for (const r of rows) {
  byRole[r.role] = (byRole[r.role] || 0) + 1;
  bySess[r.session_id] = (bySess[r.session_id] || 0) + 1;
}
out.push(`ROLES ${JSON.stringify(byRole)}`);
out.push(`SESSIONS ${JSON.stringify(bySess)}`);
const users = rows.filter(r => r.role === 'user' && !String(r.content || '').startsWith('[IMPORTANT:'));
out.push(`HUMAN_USER_LIKE ${users.length}`);
out.push('==== USER MESSAGES ====');
let prev = null;
for (const u of users) {
  const gap = prev ? Math.round((u.timestamp - prev) / 60) : '-';
  prev = u.timestamp;
  out.push(`[${t8(u.timestamp)}] (gap ${gap}m, len ${String(u.content || '').length}) ${String(u.content || '')}`);
}
// assistant stats
const asst = rows.filter(r => r.role === 'assistant');
const nonEmpty = asst.filter(a => String(a.content || '').trim().length > 0);
const chars = nonEmpty.reduce((s, a) => s + String(a.content).length, 0);
const longs = nonEmpty.filter(a => String(a.content).length > 400).length;
const tool = rows.filter(r => r.role === 'tool');
const toolChars = tool.reduce((s, a) => s + String(a.content || '').length, 0);
out.push(`==== STATS ====`);
out.push(`assistant ${asst.length} (nonEmpty ${nonEmpty.length}, chars ${chars}, >400 ${longs}); tool ${tool.length} chars ${toolChars}`);
// duplicate assistant prefixes
const dup = {};
for (const a of nonEmpty) {
  const k = String(a.content).slice(0, 40);
  dup[k] = (dup[k] || 0) + 1;
}
const dups = Object.entries(dup).filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
out.push(`DUP_PREFIX_GROUPS ${dups.length}`);
for (const [k, c] of dups.slice(0, 25)) out.push(`  x${c} ${k.replace(/\n/g, ' ')}`);
out.push(`FIRST_MSG [${t8(rows[0].timestamp)}] ${rows[0].role}: ${String(rows[0].content || '').slice(0, 200)}`);
out.push(`LAST_MSG [${t8(rows[rows.length - 1].timestamp)}] ${rows[rows.length - 1].role}: ${String(rows[rows.length - 1].content || '').slice(0, 300)}`);

// full assistant text (for reading)
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t95_asst.txt',
  nonEmpty.map(a => `--- [${t8(a.timestamp)}] ---\n${a.content}`).join('\n\n'), 'utf8');
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t95_probe.txt', out.join('\n'), 'utf8');
console.log(out.join('\n').slice(0, 8000));
