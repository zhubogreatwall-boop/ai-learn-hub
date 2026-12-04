const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const HERMES = 'D:/hermes';
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};

// 窗口：2026-11-19 03:00 -> 2026-11-20 03:00 (Asia/Shanghai)
const start = new Date(2026, 10, 19, 3, 0, 0);
const end = new Date(2026, 10, 20, 3, 0, 0);
const startSec = start.getTime() / 1000;
const endSec = end.getTime() / 1000;

const db = new DatabaseSync(path.join(HERMES, 'state.db'), { readOnly: true });
const q = (s, ...a) => db.prepare(s).all(...a);

console.log('window:', t8(startSec), '->', t8(endSec));
const cnt = q('SELECT COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ?', startSec, endSec)[0].c;
const roles = q('SELECT role, COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY role', startSec, endSec);
const sess = q('SELECT session_id, COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY session_id', startSec, endSec);
console.log('messages:', cnt, JSON.stringify(roles), JSON.stringify(sess));

const users = q(`SELECT id, timestamp, session_id, content FROM messages WHERE role='user' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp`, startSec, endSec);
console.log('\n=== USER messages: ' + users.length + ' ===');
for (const u of users) {
  console.log(`\n[#${u.id}] ${t8(u.timestamp)} (${u.session_id})`);
  console.log(String(u.content).slice(0, 900));
}

const asst = q(`SELECT id, timestamp, content FROM messages WHERE role='assistant' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp`, startSec, endSec);
const longAsst = asst.filter(a => a.content && String(a.content).length > 200);
console.log('\n=== ASSISTANT total ' + asst.length + ', long(>200) ' + longAsst.length + ' ===');
for (const a of longAsst.slice(-40)) {
  console.log(`\n[A#${a.id}] ${t8(a.timestamp)}`);
  console.log(String(a.content).slice(0, 700));
}
