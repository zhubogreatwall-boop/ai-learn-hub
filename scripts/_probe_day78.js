const fs=require('fs');
function tryDb(p){
  try{
    const {DatabaseSync}=require('node:sqlite');
    const db=new DatabaseSync(p,{readOnly:true});
    const t=db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(r=>r.name);
    console.log('OK',p, t.join(','));
  }catch(e){console.log('ERR',p,e.message);}
}
tryDb('D:/hermes/state.db');
tryDb('D:/hermes/cron/executions.db');
console.log('sqlite version', process.version);
