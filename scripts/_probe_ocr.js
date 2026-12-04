const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, tool_name, substr(replace(replace(content,char(10),' '),char(13),' '),1,1600) c FROM messages WHERE session_id='cron_1face4bd2e78_20261027_030014' AND id IN (11992,11994,11995,11996,11997,11998) ORDER BY id").all();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_ocr_out.json', JSON.stringify(rows, null, 1), 'utf8');
console.log('ok');
