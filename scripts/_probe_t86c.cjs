const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
};
const start = new Date(2026, 10, 21, 0, 0, 0), end = new Date(2026, 10, 22, 3, 0, 0);
const s = start.getTime() / 1000, e = end.getTime() / 1000;
const out = [];
const L = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));

const tools = db.prepare("SELECT id,timestamp,tool_name,substr(content,1,200) c FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(s, e);
L('tool msgs', tools.length);
const counts = {};
for (const t of tools) counts[t.tool_name] = (counts[t.tool_name] || 0) + 1;
L('by name', counts);
for (const t of tools) L('-', t.id, t8(t.timestamp), t.tool_name, '|', String(t.c || '').replace(/\s+/g, ' '));
fs.writeFileSync(path.join(__dirname, '_probe_t86c_out.txt'), out.join('\n'), 'utf8');
console.log('ok', tools.length);
