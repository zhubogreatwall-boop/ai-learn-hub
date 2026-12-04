const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
const rows=q("SELECT id, role, timestamp, substr(content,1,1200) c FROM messages WHERE timestamp>=? AND timestamp<? AND id>=12153 ORDER BY id",1793156000,1793163700);
for(const r of rows){console.log('---'+r.id+' ['+r.role+']');console.log(r.c.replace(/\n/g,' | ').slice(0,1200));}
