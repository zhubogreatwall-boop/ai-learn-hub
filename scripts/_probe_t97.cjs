const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };
const start = Date.UTC(2026, 11, 3, 3, 0, 0) / 1000 - 8 * 3600;
const end = start + 86400;
const q = (s, ...a) => db.prepare(s).all(...a);
const rows = q(`SELECT id, session_id, role, content, timestamp FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC`, start, end);
const out = [];
out.push(`WINDOW ${t8(start)} -> ${t8(end)} rows=${rows.length}`);
const byRole = {}, byHour = {};
for (const r of rows) { byRole[r.role]=(byRole[r.role]||0)+1; const h=t8(r.timestamp).slice(11,13); byHour[h]=(byHour[h]||0)+1; }
out.push(`ROLES ${JSON.stringify(byRole)}`);
out.push(`BY_HOUR ${JSON.stringify(byHour)}`);
const users = rows.filter(r => r.role === 'user' && !String(r.content||'').startsWith('[IMPORTANT:'));
out.push(`USER_RAW ${users.length}`);
out.push('==== USER MESSAGES ====');
let prev=null;
for (const u of users) { const c=String(u.content||''); const gap = prev? Math.round((u.timestamp-prev)/60):'-'; prev=u.timestamp;
  out.push(`[${t8(u.timestamp)}] (gap ${gap}m, len ${c.length}) ${c.length>800? c.slice(0,800)+' ...[cut '+c.length+']' : c}`); }
const asst = rows.filter(r=>r.role==='assistant');
const ne = asst.filter(a=>String(a.content||'').trim().length>0);
out.push('==== STATS ====');
out.push(`assistant ${asst.length} (nonEmpty ${ne.length}, chars ${ne.reduce((s,a)=>s+String(a.content).length,0)}, >400 ${ne.filter(a=>String(a.content).length>400).length}); tool ${rows.filter(r=>r.role==='tool').length} chars ${rows.filter(r=>r.role==='tool').reduce((s,a)=>s+String(a.content||'').length,0)}`);
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t97_asst.txt', ne.map(a=>`--- [${t8(a.timestamp)}] ---\n${a.content}`).join('\n\n'),'utf8');
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t97_probe.txt', out.join('\n'),'utf8');
console.log('ok rows='+rows.length);
