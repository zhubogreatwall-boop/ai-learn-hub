// T-90 鍙栬瘉锛氱獥鍙?2026-11-26 03:00 -> 2026-11-27 03:00
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const HERMES = 'D:/hermes';
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};

const now = new Date();
const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 3, 0, 0);
const start = new Date(end.getTime() - 86400 * 1000);
const startSec = start.getTime() / 1000;
const endSec = startSec + 86400;

const db = new DatabaseSync(path.join(HERMES, 'state.db'), { readOnly: true });
const q = (s, ...a) => db.prepare(s).all(...a);

const rows = q('SELECT id, session_id, role, timestamp, content FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC', startSec, endSec);
console.log('TOTAL', rows.length);
const roles = {};
const sess = {};
for (const r of rows) {
  roles[r.role] = (roles[r.role] || 0) + 1;
  sess[r.session_id] = (sess[r.session_id] || 0) + 1;
}
console.log('ROLES', JSON.stringify(roles));
console.log('SESS', JSON.stringify(sess));

const users = rows.filter(r => r.role === 'user');
console.log('USER COUNT', users.length);
for (const u of users) {
  console.log('---USER', u.id, t8(u.timestamp), 'len', (u.content || '').length, 'session', u.session_id);
  console.log((u.content || '').slice(0, 3000));
}

const asst = rows.filter(r => r.role === 'assistant');
const tools = rows.filter(r => r.role === 'tool');
console.log('ASSISTANT msgs', asst.length, 'chars', asst.reduce((a, r) => a + (r.content || '').length, 0));
console.log('TOOL msgs', tools.length, 'chars', tools.reduce((a, r) => a + (r.content || '').length, 0));
console.log('FIRST', t8(rows[0].timestamp), 'LAST', t8(rows[rows.length - 1].timestamp));

fs.writeFileSync(path.join(__dirname, '_probe_t91_out.json'), JSON.stringify(rows, null, 1), 'utf8');

