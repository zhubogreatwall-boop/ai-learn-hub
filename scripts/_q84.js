const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const rows=db.prepare("SELECT id,role,tool_name,timestamp,content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp ASC").all(Math.floor(Date.parse('2026-10-19T10:50:00+08:00')/1000), Math.floor(Date.parse('2026-10-20T00:40:00+08:00')/1000));
for(const r of rows){const c=String(r.content||'').replace(/\s+/g,' ').slice(0,180);console.log(r.id, r.role, r.tool_name||'', new Date(r.timestamp*1000+8*3600000).toISOString().slice(11,19), c);}
