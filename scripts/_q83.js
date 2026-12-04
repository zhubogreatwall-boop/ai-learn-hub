const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const rows=db.prepare("SELECT id,session_id,role,content,timestamp FROM messages WHERE role='user' AND timestamp > ? ORDER BY timestamp ASC").all(Math.floor(Date.parse('2026-10-19T00:00:00+08:00')/1000));
for(const r of rows){console.log(r.id, r.session_id, new Date(r.timestamp*1000+8*3600000).toISOString().replace('T',' ').slice(0,19), JSON.stringify(String(r.content).slice(0,80)));}
