const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 25, 3, 0, 0).getTime() / 1000);
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 3600 * 8) * 1000); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

const rows = db.prepare('SELECT id, role, timestamp, content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp').all(start, end);
const human = rows.filter(r => r.role === 'user' && !r.content.startsWith('[IMPORTANT:'));
const asst = rows.filter(r => r.role === 'assistant' && r.content.trim().length > 0 && !r.content.startsWith('[PRIOR CONTEXT') && !r.content.startsWith('[CONTEXT COMPACTION'));
const tools = rows.filter(r => r.role === 'tool');

console.log('rows', rows.length, 'human', human.length, 'asstText', asst.length, 'tool', tools.length);
console.log('first ts', t8(rows[0].timestamp), 'last ts', t8(rows[rows.length - 1].timestamp));
console.log('gaps(min):', human.map((u, i) => i ? Math.round((u.timestamp - human[i - 1].timestamp) / 60) : '-').join('/'));

// tool name tally
const tally = {};
for (const t of tools) {
  let k = 'other';
  let m = t.content.match(/^\[([a-z_0-9]+)\]/);
  if (m) k = m[1];
  else {
    m = t.content.match(/"tool"\s*:\s*"([a-z_0-9]+)"/i);
    if (m) k = m[1];
  }
  tally[k] = (tally[k] || 0) + 1;
}
console.log(JSON.stringify(Object.entries(tally).sort((a, b) => b[1] - a[1])));
