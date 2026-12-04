const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const HERMES = 'D:/hermes';
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const start = new Date(2026, 10, 19, 3, 0, 0);
const end = new Date(2026, 10, 20, 3, 0, 0);
const startSec = start.getTime() / 1000;
const endSec = end.getTime() / 1000;

const db = new DatabaseSync(path.join(HERMES, 'state.db'), { readOnly: true });
const q = (s, ...a) => db.prepare(s).all(...a);

let out = [];
const w = s => out.push(s);

w(`window: ${t8(startSec)} -> ${t8(endSec)}`);
const roles = q('SELECT role, COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY role', startSec, endSec);
const sess = q('SELECT session_id, COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY session_id', startSec, endSec);
w(`roles: ${JSON.stringify(roles)}`);
w(`sessions: ${JSON.stringify(sess)}`);

const users = q(`SELECT id, timestamp, content FROM messages WHERE role='user' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp`, startSec, endSec);
w(`\n===== USER (${users.length}) =====`);
for (const u of users) {
  w(`\n[#${u.id}] ${t8(u.timestamp)}`);
  w(String(u.content).slice(0, 1200));
}

const asst = q(`SELECT id, timestamp, content FROM messages WHERE role='assistant' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp`, startSec, endSec);
const longAsst = asst.filter(a => a.content && String(a.content).length > 150);
w(`\n\n===== ASSISTANT (${asst.length} total, ${longAsst.length} long) =====`);
for (const a of longAsst) {
  w(`\n[A#${a.id}] ${t8(a.timestamp)} len=${String(a.content).length}`);
  w(String(a.content).slice(0, 1600));
}

// gaps
w('\n\n===== GAPS in user messages =====');
let prev = null;
for (const u of users) {
  if (prev) {
    const gap = (u.timestamp - prev.timestamp) / 60;
    w(`${t8(prev.timestamp)} -> ${t8(u.timestamp)} = ${gap.toFixed(0)} min`);
  }
  prev = u;
}

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t84_out.txt', out.join('\n'), 'utf8');
console.log('written', out.join('\n').length);
