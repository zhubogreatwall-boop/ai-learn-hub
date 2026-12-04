const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const out = {};
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, tool_name, token_count, substr(replace(content,char(10),' '),1,90) c FROM messages WHERE session_id='cron_1face4bd2e78_20261027_030014' ORDER BY timestamp DESC LIMIT 12").all();
out.tail = rows;
out.errSearch = db.prepare("SELECT id, role, substr(replace(content,char(10),' '),1,200) c FROM messages WHERE session_id='cron_1face4bd2e78_20261027_030014' AND (content LIKE '%Error%' OR content LIKE '%error%' OR content LIKE '%失败%' OR content LIKE '%ENOENT%') ORDER BY timestamp").all();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_tail_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');
