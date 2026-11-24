const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 25, 3, 0, 0).getTime() / 1000);
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };

console.log('WINDOW', t8(start), '->', t8(end));
console.log('--- by session/role ---');
console.log(db.prepare('SELECT session_id, role, COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY session_id, role').all(start, end));

console.log('--- users ---');
const users = db.prepare("SELECT id, timestamp, content FROM messages WHERE role='user' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(start, end);
for (const u of users) {
  console.log(`\n[${u.id}] ${t8(u.timestamp)} len=${u.content.length}`);
  console.log(u.content.slice(0, 1200).replace(/\n/g, ' | '));
}

console.log('\n--- tool counts ---');
console.log(db.prepare("SELECT role, COUNT(*) c FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<?").all(start, end));
