const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, timestamp, content FROM messages WHERE timestamp > ? ORDER BY timestamp ASC LIMIT 400").all(Math.floor(Date.now() / 1000) - 30 * 3600);
for (const r of rows) {
  const ts = new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
  console.log(r.id + ' | ' + r.role + ' | ' + ts + ' | ' + String(r.content).replace(/\s+/g, ' ').slice(0, 160));
}
console.log('TOTAL ' + rows.length);
