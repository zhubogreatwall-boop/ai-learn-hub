const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
};
const start = new Date(2026, 10, 21, 3, 0, 0), end = new Date(2026, 10, 22, 3, 0, 0);
const s = start.getTime() / 1000, e = end.getTime() / 1000;
const out = [];
const L = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));

L('cols', db.prepare('PRAGMA table_info(messages)').all().map(c => c.name));
const rows = db.prepare('SELECT * FROM messages WHERE role=? AND timestamp>=? AND timestamp<? ORDER BY timestamp').all('assistant', s, e);
for (const r of rows) {
  L('===', r.id, t8(r.timestamp), 'session', r.session_id, 'len', String(r.content || '').length);
  L(String(r.content || '').slice(0, 1400));
}
fs.writeFileSync(path.join(__dirname, '_probe_t86b_out.txt'), out.join('\n'), 'utf8');
console.log('ok', rows.length);
