const {DatabaseSync}=require('node:sqlite');
const out={};
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
// schema of messages & sessions
out.cols_messages=q("PRAGMA table_info(messages)").map(r=>r.name);
out.cols_sessions=q("PRAGMA table_info(sessions)").map(r=>r.name);
out.cols_usage=q("PRAGMA table_info(session_model_usage)").map(r=>r.name);
// window: 2026-10-25 00:00 to 2026-10-26 00:00 local; check timestamp type
out.ts_typeof=q("SELECT typeof(timestamp) t, MIN(timestamp) mn, MAX(timestamp) mx, COUNT(*) c FROM messages");
out.sessions_recent=q("SELECT * FROM sessions ORDER BY started_at DESC LIMIT 6");
const cdb=new DatabaseSync('D:/hermes/cron/executions.db',{readOnly:true});
out.exec_cols=cdb.prepare("PRAGMA table_info(executions)").all().map(r=>r.name);
out.exec_recent=cdb.prepare("SELECT * FROM executions ORDER BY rowid DESC LIMIT 12").all();
require('fs').writeFileSync('scripts/_probe_day78_out.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1).slice(0,6000));
