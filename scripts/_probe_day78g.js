const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
console.log(q("SELECT name FROM sqlite_master WHERE type='table'").map(r=>r.name).join(','));
for(const t of ['delivery_obligations','cron_runs','cron_jobs','async_delegations']){
 try{const r=q("PRAGMA table_info("+t+")");if(r.length)console.log('TABLE',t,r.map(c=>c.name).join(','));}catch(e){}
}
