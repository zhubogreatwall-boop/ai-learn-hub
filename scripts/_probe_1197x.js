const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, tool_name, substr(replace(content,char(10),' | '),1,1200) c FROM messages WHERE id IN (11974,11975,11976) ORDER BY id").all();
for (const r of rows) console.log('---', r.id, r.role, r.tool_name, '\n', r.c, '\n');
