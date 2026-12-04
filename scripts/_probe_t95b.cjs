const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const start = Date.UTC(2026, 11, 1, 3, 0, 0) / 1000 - 8 * 3600;
const end = start + 86400;
const q = (s, ...a) => db.prepare(s).all(...a);
const rows = q(`SELECT id, session_id, role, content, timestamp FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC`, start, end);
const lines = [];
const byRole = {}; const bySess = {};
for (const r of rows) { byRole[r.role] = (byRole[r.role] || 0) + 1; bySess[r.session_id] = (bySess[r.session_id] || 0) + 1; }
lines.push(`WINDOW ${t8(start)} -> ${t8(end)} rows=${rows.length}`);
lines.push(`ROLES ${JSON.stringify(byRole)} SESSIONS ${JSON.stringify(bySess)}`);
const users = rows.filter(r => r.role === 'user' && !String(r.content || '').startsWith('[IMPORTANT:') && !String(r.content || '').startsWith('[CONTEXT COMPACTION'));
lines.push(`HUMAN_LIKE ${users.length}`);
// dedupe consecutive duplicates
let prevContent = null;
lines.push('==== USER (dedup) ====');
for (const u of users) {
  const c = String(u.content || '').replace(/\r?\n/g, ' / ');
  if (c === prevContent) { lines.push(`   ...dup @${t8(u.timestamp)}`); continue; }
  prevContent = c;
  lines.push(`[${t8(u.timestamp)}] (${c.length}) ${c.length > 600 ? c.slice(0, 600) + ' …' : c}`);
}
const asst = rows.filter(r => r.role === 'assistant');
const nonEmpty = asst.filter(a => String(a.content || '').trim().length > 0);
const chars = nonEmpty.reduce((s, a) => s + String(a.content).length, 0);
lines.push(`==== STATS ====`);
lines.push(`assistant ${asst.length} nonEmpty ${nonEmpty.length} chars ${chars} >400 ${nonEmpty.filter(a => String(a.content).length > 400).length}; tool ${rows.filter(r => r.role === 'tool').length} chars ${rows.filter(r => r.role === 'tool').reduce((s, a) => s + String(a.content || '').length, 0)}`);
lines.push(`FIRST [${t8(rows[0].timestamp)}] ${rows[0].role}: ${String(rows[0].content || '').slice(0, 200).replace(/\r?\n/g, ' ')}`);
lines.push(`LAST [${t8(rows[rows.length - 1].timestamp)}] ${rows[rows.length - 1].role}: ${String(rows[rows.length - 1].content || '').slice(0, 200).replace(/\r?\n/g, ' ')}`);
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t95_probe.txt', lines.join('\n'), 'utf8');
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t95_asst.txt',
  nonEmpty.map(a => `--- [${t8(a.timestamp)}] ---\n${a.content}`).join('\n\n'), 'utf8');
console.log(lines.join('\n'));
