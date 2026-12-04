const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad=n=>String(n).padStart(2,'0');
const t8=s=>{const d=new Date((s+8*3600)*1000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;};
const now=new Date();
const end=new Date(now.getFullYear(),now.getMonth(),now.getDate(),3,0,0);
const startSec=(end.getTime()-86400*1000)/1000, endSec=startSec+86400;
const rows=db.prepare("SELECT id,timestamp,role,session_id,content FROM messages WHERE timestamp>=? AND timestamp<? AND role='user' ORDER BY timestamp").all(startSec,endSec);
console.log('USER rows:',rows.length);
for(const r of rows){ console.log(`#${r.id} ${t8(r.timestamp)} [${r.session_id}] :: ${String(r.content).replace(/\n/g,' | ').slice(0,300)}`); }
