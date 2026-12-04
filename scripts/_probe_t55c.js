const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
const rows = q("SELECT id, session_id, role, tool_name, substr(replace(content,char(10),' '),1,220) c, timestamp FROM messages WHERE session_id='20260810_171619_9b2506ba' AND timestamp >= 1793095181 ORDER BY timestamp");
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t55c_out.json', JSON.stringify(rows, null, 1), 'utf8');
console.log('rows', rows.length);
