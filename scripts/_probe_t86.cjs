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

L('window', t8(s), '->', t8(e));
L('roles', db.prepare('SELECT role,COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY role').all(s, e));
L('sessions', db.prepare('SELECT session_id,COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY session_id').all(s, e));
const users = db.prepare("SELECT id,timestamp,content FROM messages WHERE role='user' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(s, e);
L('user count', users.length);
let prev = null;
for (const u of users) {
  const gap = prev ? ((u.timestamp - prev) / 60).toFixed(0) : '-';
  L('#', u.id, t8(u.timestamp), 'gap(min)', gap, '|', String(u.content).replace(/\s+/g, ' ').slice(0, 300));
  prev = u.timestamp;
}
// assistant long replies
const asst = db.prepare("SELECT id,timestamp,length(content) n,substr(content,1,200) t FROM messages WHERE role='assistant' AND timestamp>=? AND timestamp<? AND length(content)>150 ORDER BY timestamp").all(s, e);
L('long assistant replies', asst.length);
for (const a of asst) L(' A#', a.id, t8(a.timestamp), a.n, '|', String(a.t).replace(/\s+/g, ' '));
fs.writeFileSync(path.join(__dirname, '_probe_t86_out.txt'), out.join('\n'), 'utf8');
console.log('ok', out.length);

