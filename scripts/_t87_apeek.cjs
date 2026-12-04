const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad=n=>String(n).padStart(2,'0');
const t8=s=>{const d=new Date((s+8*3600)*1000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;};
const now=new Date();
const end=new Date(now.getFullYear(),now.getMonth(),now.getDate(),3,0,0);
const startSec=(end.getTime()-86400*1000)/1000, endSec=startSec+86400;
// assistant summaries: pick messages with tool_calls names? check assistant content format for tool names
const a=db.prepare("SELECT timestamp,substr(content,1,300) c FROM messages WHERE timestamp>=? AND timestamp<? AND role='assistant' AND content LIKE '%tool%' LIMIT 3").all(startSec,endSec);
for(const r of a) console.log('---',t8(r.timestamp),'\n',r.c);
