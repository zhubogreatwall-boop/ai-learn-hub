const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, timestamp, length(content) AS len FROM messages WHERE timestamp > ? ORDER BY timestamp ASC").all(1792480800);
console.log('after 2026-10-20 08:00 CST total=' + rows.length);
for (const r of rows.slice(0, 40)) {
  const ts = new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
  console.log(r.id + ' | ' + r.role + ' | ' + ts + ' | len=' + r.len);
}
const mx = db.prepare('SELECT MAX(id) AS m, MAX(timestamp) AS t FROM messages').get();
console.log('max id=' + mx.m + ' last ts=' + new Date(mx.t * 1000 + 8 * 3600000).toISOString().slice(0, 19));
const s = db.prepare('SELECT COUNT(*) AS c FROM sessions').get();
console.log('sessions=' + s.c);
