const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite',{readOnly:true});
console.log(db.prepare("PRAGMA table_info(cron_jobs)").all().map(x=>x.name).join(','));
const rows=db.prepare("SELECT * FROM cron_jobs WHERE name LIKE '%成长日记%'").all();
console.log(JSON.stringify(rows,null,1));
