const {DatabaseSync}=require('node:sqlite');
const fs=require('fs');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
const ss=s=>new Date(s*1000).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
const lastHuman=1792454026.57193;
const out={};
out.last_human_local=ss(lastHuman);
out.hours_since_last_human_to_1026_0200=((new Date('2026-10-26T02:00:00+08:00').getTime()/1000-lastHuman)/3600).toFixed(1);
out.hours_since_last_human_to_session_start=((1792868449.5995-lastHuman)/3600).toFixed(1);
out.last_human_id=11417;
// all sessions in last 7 days
const s7=Math.floor(new Date('2026-10-19T00:00:00+08:00').getTime()/1000);
out.sessions7=q("SELECT id, started_at, ended_at, end_reason, message_count, api_call_count, cache_read_tokens FROM sessions WHERE started_at>=? ORDER BY started_at",s7).map(r=>({...r,start:r.started_at?ss(r.started_at):null, dur:r.started_at&&r.ended_at?Math.round(r.ended_at-r.started_at):null}));
// daily message counts 10-19..10-25
out.daily=[];
for(let d=19;d<=25;d++){
  const a=Math.floor(new Date(`2026-10-${d}T00:00:00+08:00`).getTime()/1000);
  const b=a+86400;
  const r=q("SELECT role, COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY role",a,b);
  out.daily.push({date:`2026-10-${d}`, rows:r.map(x=>x.role+':'+x.c).join(' ')});
}
fs.writeFileSync('scripts/_probe_day78d_out.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
