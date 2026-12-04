const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const now = new Date();
const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 3, 0, 0);
const start = new Date(end.getTime() - 86400 * 1000);
const startSec = start.getTime() / 1000;
const endSec = startSec + 86400;

const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const q = (s, ...a) => db.prepare(s).all(...a);
const rows = q('SELECT id, session_id, role, timestamp, content FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC, id ASC', startSec, endSec);

let out = [];
out.push('COUNT ' + rows.length);
const sess = {}; const roles = {};
for (const r of rows) { sess[r.session_id] = (sess[r.session_id] || 0) + 1; roles[r.role] = (roles[r.role] || 0) + 1; }
out.push('SESSIONS ' + JSON.stringify(sess));
out.push('ROLES ' + JSON.stringify(roles));
out.push('FIRST ' + t8(rows[0].timestamp) + ' LAST ' + t8(rows[rows.length - 1].timestamp));

fs.writeFileSync('scripts/_probe_t93_out.json', JSON.stringify(rows, null, 1), 'utf8');

// readable dump
let txt = '';
for (const r of rows) {
  txt += `\n===== #${r.id} [${r.role}] ${t8(r.timestamp)} =====\n${r.content}\n`;
}
fs.writeFileSync('scripts/_probe_t93.txt', txt, 'utf8');
console.log(out.join('\n'));
console.log('LEN ' + txt.length);
