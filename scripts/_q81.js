const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite',{readOnly:true});
console.log(JSON.stringify(db.prepare('SELECT seq,error,duration_ms,total_tokens,delivered FROM cron_run_logs WHERE seq=81').all(),null,1));
console.log(JSON.stringify(db.prepare('SELECT id,name,schedule_json,last_run_status,consecutive_errors,last_run_ms,last_delivered FROM cron_jobs').all(),null,1));
