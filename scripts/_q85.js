const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const rows=db.prepare("SELECT id,role,tool_name,timestamp,content FROM messages WHERE id > 11325 ORDER BY timestamp ASC").all();
for(const r of rows){const c=String(r.content||'').replace(/\s+/g,' ').slice(0,400);console.log(r.id, r.role, r.tool_name||'', new Date(r.timestamp*1000+8*3600000).toISOString().slice(11,19), c);}
