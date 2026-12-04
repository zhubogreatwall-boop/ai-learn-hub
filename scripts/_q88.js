const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const r=db.prepare("SELECT substr(content,1,2000) c FROM messages WHERE id IN (11318,11319,11320)").all();
for(const x of r) console.log('----\n'+x.c);
