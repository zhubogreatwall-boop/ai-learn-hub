const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad=n=>String(n).padStart(2,'0');
const t8=s=>{const d=new Date((s+8*3600)*1000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;};
const now=new Date();
const end=new Date(now.getFullYear(),now.getMonth(),now.getDate(),3,0,0);
const startSec=(end.getTime()-86400*1000)/1000, endSec=startSec+86400;
const rows=db.prepare("SELECT role,COUNT(*) c,SUM(LENGTH(content)) s FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY role").all(startSec,endSec);
console.log(JSON.stringify(rows));
const sess=db.prepare("SELECT session_id,COUNT(*) c,MIN(timestamp) a,MAX(timestamp) b FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY session_id").all(startSec,endSec);
for(const s of sess) console.log(s.session_id, s.c, t8(s.a),'->',t8(s.b));
const tools=db.prepare("SELECT COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? AND role='tool'").all(startSec,endSec);
console.log('tool rows',JSON.stringify(tools));
// assistant long replies
const as=db.prepare("SELECT timestamp,LENGTH(content) l,substr(content,1,80) s FROM messages WHERE timestamp>=? AND timestamp<? AND role='assistant' AND LENGTH(content)>400 ORDER BY timestamp").all(startSec,endSec);
console.log('assistant >400 chars:',as.length,'total',as.reduce((a,b)=>a+b.l,0));
const toolTotal=db.prepare("SELECT SUM(LENGTH(content)) s FROM messages WHERE timestamp>=? AND timestamp<? AND role='tool'").all(startSec,endSec);
console.log('tool chars',JSON.stringify(toolTotal));
