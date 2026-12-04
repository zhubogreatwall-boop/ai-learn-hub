const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const r=db.prepare("SELECT id,role,tool_name,substr(content,1,1200) c FROM messages WHERE id BETWEEN 11308 AND 11309").all();
console.log(JSON.stringify(r,null,1));
