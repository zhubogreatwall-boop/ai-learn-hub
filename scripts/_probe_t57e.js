const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
const rows=q("SELECT id, session_id, timestamp, substr(content,1,600) c FROM messages WHERE id>=12070 AND id<=12152 ORDER BY id");
for(const r of rows){ if(r.c.trim()==='') continue; console.log('---'+r.id+' ['+r.session_id.slice(0,12)+']'); console.log(r.c.replace(/\n/g,' | ').slice(0,600)); }
