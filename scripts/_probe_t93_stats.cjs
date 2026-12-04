const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };
const now = new Date();
const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 3, 0, 0);
const s0 = end.getTime() / 1000 - 86400, e0 = s0 + 86400;
const rows = db.prepare('SELECT id,role,timestamp,content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp, id').all(s0, e0);
const out = {};
out.window = [t8(s0), t8(e0)];
out.rows = rows.length;
const roles = {}; for (const r of rows) roles[r.role] = (roles[r.role] || 0) + 1;
out.roles = roles;
const users = rows.filter(r => r.role === 'user');
out.users = users.map(r => [r.id, t8(r.timestamp), r.content.replace(/\n/g, ' ⏎ ').slice(0, 70)]);
const asstChars = rows.filter(r => r.role === 'assistant').reduce((a, r) => a + (r.content || '').length, 0);
const toolChars = rows.filter(r => r.role === 'tool').reduce((a, r) => a + (r.content || '').length, 0);
out.chars = { assistant: asstChars, tool: toolChars };
out.empties = rows.filter(r => r.role === 'assistant' && !(r.content || '').trim()).length;
// long assistant messages
out.longAsst = rows.filter(r => r.role === 'assistant').sort((a, b) => b.content.length - a.content.length).slice(0, 4).map(r => [r.id, t8(r.timestamp), r.content.length]);
// long tool
out.longTool = rows.filter(r => r.role === 'tool').sort((a, b) => b.content.length - a.content.length).slice(0, 6).map(r => [r.id, t8(r.timestamp), r.content.length]);
// total msg count for session ever
out.sessionTotal = db.prepare('SELECT COUNT(*) c FROM messages WHERE session_id=?').get('20260810_171619_9b2506ba').c;
console.log(JSON.stringify(out, null, 1));
