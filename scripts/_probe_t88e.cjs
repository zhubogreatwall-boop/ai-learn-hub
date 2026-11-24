const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 25, 3, 0, 0).getTime() / 1000);
const rows = db.prepare('SELECT id, role, timestamp, content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp').all(start, end);
const groups = {};
for (const t of rows.filter(r => r.role === 'tool')) {
  const g = t.content.startsWith('{"output"') || t.content.startsWith('{"status"') ? 'json-run' : t.content.slice(0, 4);
  groups[g] = (groups[g] || 0) + 1;
}
console.log(groups);
