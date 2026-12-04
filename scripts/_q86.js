const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const rows=db.prepare("SELECT id,role,tool_name,timestamp,substr(content,1,2500) c FROM messages WHERE id >= 11330 ORDER BY timestamp ASC").all();
for(const r of rows){const c=String(r.c||'').replace(/\s+/g,' ');console.log('['+r.id+' '+r.role+' '+(r.tool_name||'')+' '+new Date(r.timestamp*1000+8*3600000).toISOString().slice(11,19)+'] '+c.slice(0,700));}
