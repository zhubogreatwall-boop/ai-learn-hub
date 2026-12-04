const {DatabaseSync}=require('node:sqlite');
const fs=require('fs');
const db=new DatabaseSync('D:/hermes/cron/executions.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
const rows=q("SELECT job_id,status,claimed_at,started_at,finished_at,error FROM executions WHERE claimed_at LIKE '2026-10-2%' ORDER BY claimed_at");
const out=rows.map(r=>({job:r.job_id,st:r.status,cl:r.claimed_at,fi:r.finished_at,err:r.error? String(r.error).slice(0,200):null,
  dur: r.finished_at&&r.claimed_at? Math.round((new Date(r.finished_at)-new Date(r.claimed_at))/1000):null}));
fs.writeFileSync('scripts/_probe_day78f_out.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
