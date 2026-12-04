const { DatabaseSync } = require('node:sqlite');
const fs=require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad=n=>String(n).padStart(2,'0');
const t8=s=>{const d=new Date((s+8*3600)*1000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;};
const now=new Date();
const end=new Date(now.getFullYear(),now.getMonth(),now.getDate(),3,0,0);
const startSec=(end.getTime()-86400*1000)/1000, endSec=startSec+86400;
const rows=db.prepare("SELECT id,session_id,timestamp,role,content FROM messages WHERE timestamp>=? AND timestamp<? ORDER BY timestamp").all(startSec,endSec);
let out=[];
for(const r of rows){
  const c=String(r.content||'').replace(/\r/g,'');
  if(r.role==='assistant'){
    out.push(`\n===== A #${r.id} ${t8(r.timestamp)} [${r.session_id}] len=${c.length}\n${c.slice(0,2500)}`);
  } else if(r.role==='user'){
    out.push(`\n##### U #${r.id} ${t8(r.timestamp)}\n${c.slice(0,600)}`);
  } else if(r.role==='tool'){
    out.push(`\n~~~ T #${r.id} ${t8(r.timestamp)} len=${c.length}\n${c.slice(0,400)}`);
  }
}
fs.writeFileSync('scripts/_t87_full.txt',out.join('\n'),'utf8');
console.log('written',out.length);
