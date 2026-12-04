const sqlite = require('node:sqlite');
const fs = require('fs');
const db = new sqlite.DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
};
const start = new Date(2026, 10, 21, 3, 0, 0), end = new Date(2026, 10, 22, 3, 0, 0);
const s = start.getTime() / 1000, e = end.getTime() / 1000;
const out = [];
const L = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));

const tools = db.prepare("SELECT id,timestamp,tool_name,length(content) n,content FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(s, e);
const counts = {};
for (const t of tools) counts[t.tool_name] = (counts[t.tool_name] || 0) + 1;
L('tool total', tools.length, counts);

// key artifacts & validation
for (const t of tools) {
  const c = String(t.content || '');
  let verdict = '';
  if (/exit_code": (?!0)\d+/.test(c)) verdict = 'EXIT_NONZERO';
  if (/http=200/.test(c) && /workbuddy|Agent Skills/.test(c)) verdict = 'HTTP200 核站';
  if (/鉁?http=200|http=200/.test(c)) verdict = '';
  if (/record_id/.test(c)) verdict = '入库';
  if (/total \| tools/.test(c)) verdict = 'PG 校验';
  if (/200/.test(c) && /projects/.test(c)) verdict = 'projects 200';
  L('-', t.id, t8(t.timestamp), t.tool_name, t.n, verdict, '|', c.replace(/\s+/g, ' ').slice(0, 160));
}
fs.writeFileSync(__dirname + '/_probe_t86_full.txt', out.join('\n'), 'utf8');
console.log('ok');
