// T-96 取证探针：窗口 2026-12-02 03:00 -> 2026-12-03 03:00（本地）
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const start = Date.UTC(2026, 11, 2, 3, 0, 0) / 1000 - 8 * 3600;
const end = start + 86400;
const q = (s, ...a) => db.prepare(s).all(...a);

const rows = q(`SELECT id, session_id, role, content, timestamp FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC`, start, end);
const out = [];
out.push(`WINDOW ${t8(start)} -> ${t8(end)}  rows=${rows.length}`);
const byRole = {}, bySess = {}, byHour = {};
for (const r of rows) {
  byRole[r.role] = (byRole[r.role] || 0) + 1;
  bySess[r.session_id] = (bySess[r.session_id] || 0) + 1;
  const h = t8(r.timestamp).slice(11, 13);
  byHour[h] = (byHour[h] || 0) + 1;
}
out.push(`ROLES ${JSON.stringify(byRole)}`);
out.push(`SESSIONS ${JSON.stringify(bySess)}`);
out.push(`BY_HOUR ${JSON.stringify(byHour)}`);

const users = rows.filter(r => r.role === 'user' && !String(r.content || '').startsWith('[IMPORTANT:'));
out.push(`USER_RAW ${users.length}`);
out.push('==== USER MESSAGES (dedup exact) ====');
let prev = null, prevC = null, dedup = 0;
for (const u of users) {
  const c = String(u.content || '');
  if (c === prevC && prev !== null && u.timestamp - prev < 120) { dedup++; out.push(`   ...dup @${t8(u.timestamp)}`); continue; }
  const gap = prev ? Math.round((u.timestamp - prev) / 60) : '-';
  prev = u.timestamp; prevC = c;
  out.push(`[${t8(u.timestamp)}] (gap ${gap}m, len ${c.length}) ${c.length > 700 ? c.slice(0, 700) + ' ...[cut ' + c.length + ']' : c}`);
}
out.push(`DUPS ${dedup}`);

const asst = rows.filter(r => r.role === 'assistant');
const nonEmpty = asst.filter(a => String(a.content || '').trim().length > 0);
const chars = nonEmpty.reduce((s, a) => s + String(a.content).length, 0);
const longs = nonEmpty.filter(a => String(a.content).length > 400).length;
const tool = rows.filter(r => r.role === 'tool');
const toolChars = tool.reduce((s, a) => s + String(a.content || '').length, 0);
out.push('==== STATS ====');
out.push(`assistant ${asst.length} (nonEmpty ${nonEmpty.length}, chars ${chars}, >400 ${longs}); tool ${tool.length} chars ${toolChars}`);
out.push(`FIRST [${t8(rows[0].timestamp)}] ${rows[0].role}: ${String(rows[0].content || '').slice(0, 300)}`);
out.push(`LAST [${t8(rows[rows.length - 1].timestamp)}] ${rows[rows.length - 1].role}: ${String(rows[rows.length - 1].content || '').slice(0, 400)}`);

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t96_asst.txt',
  nonEmpty.map(a => `--- [${t8(a.timestamp)}] ---\n${a.content}`).join('\n\n'), 'utf8');
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t96_probe.txt', out.join('\n'), 'utf8');
console.log(out.join('\n'));
