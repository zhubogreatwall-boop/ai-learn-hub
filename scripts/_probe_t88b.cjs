const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 25, 3, 0, 0).getTime() / 1000);
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };
const fs = require('fs');
let out = '';

const rows = db.prepare('SELECT id, role, timestamp, content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp').all(start, end);
out += `TOTAL ${rows.length}\n`;

// human texts
const users = rows.filter(r => r.role === 'user' && !r.content.startsWith('[IMPORTANT:'));
out += `\n=== HUMAN (${users.length}) ===\n`;
let prev = null;
for (const u of users) {
  const gap = prev ? Math.round((u.timestamp - prev) / 60) : '-';
  prev = u.timestamp;
  out += `\n[${u.id}] ${t8(u.timestamp)} gap=${gap}min len=${u.content.length}\n${u.content}\n`;
}

// assistant messages: length stats, line 1 timestamps
const asst = rows.filter(r => r.role === 'assistant');
const tools = rows.filter(r => r.role === 'tool');
out += `\n=== ASSISTANT ${asst.length} tools ${tools.length} ===\n`;
let totalChars = 0; const longs = [];
for (const a of asst) { totalChars += a.content.length; if (a.content.length > 400) longs.push(a); }
out += `asstChars ${totalChars} long(${longs.length})\n`;
out += `toolChars ${tools.reduce((s, t) => s + t.content.length, 0)}\n`;

// tool call signatures: extract tool names from tool content or json
const sig = {};
for (const t of tools) {
  const m = t.content.match(/"?name"?\s*:\s*"([a-z_]+)"/) || t.content.match(/^([a-z_]+)\(/);
  const k = m ? m[1] : 'other:' + t.content.slice(0, 30).replace(/\n/g, ' ');
  sig[k] = (sig[k] || 0) + 1;
}
out += 'sig ' + JSON.stringify(Object.entries(sig).sort((a, b) => b[1] - a[1]).slice(0, 25)) + '\n';

// assistant first line / headers to see intent per turn
out += `\n=== ASSISTANT HEADERS ===\n`;
for (const a of asst) {
  const c = a.content.replace(/\r/g, '');
  if (/^\d{2}:\d{2}/.test(c.trim())) continue;
  const first = c.split('\n').find(l => l.trim().length > 0) || '';
  out += `${a.id} ${t8(a.timestamp)} ${a.content.length}c | ${first.slice(0, 110)}\n`;
}
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t88_a.txt', out, 'utf8');
console.log('written', out.length);
