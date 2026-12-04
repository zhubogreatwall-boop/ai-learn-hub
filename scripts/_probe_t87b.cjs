const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 23, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };

const rows = db.prepare('SELECT id, role, timestamp, content, tool_name, tool_calls FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp').all(start, end);
let out = '';
for (const r of rows) {
  out += `\n=== [${r.id}] ${r.role} ${t8(r.timestamp)} tool=${r.tool_name || ''} len=${(r.content || '').length} ===\n`;
  out += (r.content || '').slice(0, 1500);
  if (r.tool_calls) out += '\nTOOLCALLS: ' + String(r.tool_calls).slice(0, 600);
}
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t87_full.txt', out, 'utf8');
console.log('wrote', out.length);
