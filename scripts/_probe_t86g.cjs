const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const col = n => db.prepare(`SELECT COUNT(*) c FROM messages WHERE ${n} IS NOT NULL AND ${n} <> ''`).all()[0].c;
for (const n of ['reasoning', 'reasoning_content', 'reasoning_details', 'display_kind', 'api_content', 'codex_reasoning_items', 'finish_reason']) console.log(n, col(n));
const s = new Date(2026, 10, 21, 3, 0, 0).getTime() / 1000, e = new Date(2026, 10, 22, 3, 0, 0).getTime() / 1000;
const r = db.prepare("SELECT id,role,length(reasoning) a,length(reasoning_content) b,substr(coalesce(nullif(reasoning,''), nullif(reasoning_content,'')),1,120) t FROM messages WHERE timestamp>=? AND timestamp<? AND role IN ('assistant') AND (coalesce(reasoning,'')<>'' OR coalesce(reasoning_content,'')<>'') LIMIT 5").all(s, e);
console.log(JSON.stringify(r, null, 1).slice(0, 1500));
// kanban cards for 项目集?
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite%'").all().map(x => x.name);
console.log(tables.join(','));
