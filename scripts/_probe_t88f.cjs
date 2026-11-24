const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id,timestamp,content FROM messages WHERE role='tool' AND content LIKE '[terminal]%' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(
  Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000),
  Math.floor(new Date(2026, 10, 25, 3, 0, 0).getTime() / 1000)
);
const out = rows.map(r => r.content.split('\n').slice(0, 2).join(' ').slice(0, 170)).join('\n');
require('fs').writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t88_term.txt', out, 'utf8');
console.log(out.slice(0, 4000));
