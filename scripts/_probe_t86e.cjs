const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const s = Date.parse('2026-11-20T19:00:00Z') / 1000, e = Date.parse('2026-11-21T19:00:00Z') / 1000;
const r = db.prepare("SELECT tool_name,count(*) c FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<? GROUP BY tool_name ORDER BY c DESC").all(s, e);
console.log('by tool_name', JSON.stringify(r));
const errs = db.prepare("SELECT id,timestamp,tool_name,substr(content,1,160) c FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<? AND (content LIKE '%\"exit_code\": 1%' OR content LIKE '%\"success\": false%' OR content LIKE '%Refusing%' OR content LIKE '%error\":%') ORDER BY timestamp").all(s, e);
console.log('tool errors', errs.length);
for (const x of errs) console.log(x.id, x.tool_name, String(x.c).replace(/\s+/g, ' ').slice(0, 150));
