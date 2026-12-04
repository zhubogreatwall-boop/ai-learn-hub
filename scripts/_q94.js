const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, session_id, role, timestamp, substr(content,1,400) AS c FROM messages WHERE id BETWEEN 11417 AND 11430 ORDER BY id").all();
for (const r of rows) {
  const ts = new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
  console.log('---- ' + r.id + ' | ' + r.role + ' | ' + ts + ' | ' + r.session_id);
  console.log(String(r.c).replace(/\r/g, ''));
}
