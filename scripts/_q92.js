const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, timestamp, content FROM messages WHERE timestamp > ? ORDER BY timestamp ASC").all(1792480800);
for (const r of rows) {
  const ts = new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
  console.log(r.id + ' | ' + r.role + ' | ' + ts + ' | ' + String(r.content).replace(/\s+/g, ' ').slice(0, 220));
}
// 10-20 全天 user 计数（排除 cron / 系统提示）
const all = db.prepare("SELECT id, timestamp, content FROM messages WHERE role='user' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp ASC").all(1792425600, 1792512000);
console.log('=== USER 10-20 count(all)=' + all.length);
for (const r of all) {
  const ts = new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
  console.log('U ' + r.id + ' | ' + ts + ' | ' + String(r.content).replace(/\s+/g, ' ').slice(0, 120));
}
