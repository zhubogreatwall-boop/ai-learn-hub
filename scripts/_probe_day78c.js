const {DatabaseSync}=require('node:sqlite');
const fs=require('fs');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
// window 10-25 00:00 local (UTC+8) -> epoch. Use explicit epoch conversion in JS
const start=Math.floor(new Date('2026-10-25T00:00:00+08:00').getTime()/1000);
const end=Math.floor(new Date('2026-10-26T00:00:00+08:00').getTime()/1000);
const out={window:{start,end}};
out.by_role=q("SELECT role, COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<? GROUP BY role",start,end);
out.sessions=q("SELECT id, started_at, ended_at, end_reason, message_count, tool_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens, api_call_count FROM sessions WHERE started_at>=? AND started_at<? ORDER BY started_at",start,end);
out.user_msgs=q("SELECT id, session_id, timestamp, substr(content,1,200) c, platform_message_id, observed FROM messages WHERE role='user' AND timestamp>=? AND timestamp<?",start,end);
out.first_last=q("SELECT MIN(timestamp) mn, MAX(timestamp) mx, COUNT(*) c FROM messages WHERE timestamp>=? AND timestamp<?",start,end);
// last human message overall before window: user msgs not from cron
out.last_human=q("SELECT id, session_id, timestamp, substr(content,1,160) c FROM messages WHERE role='user' AND session_id NOT LIKE 'cron_%' ORDER BY timestamp DESC LIMIT 3");
out.last_human_any=q("SELECT id, session_id, timestamp, substr(content,1,160) c FROM messages WHERE role='user' ORDER BY id DESC LIMIT 5");
fs.writeFileSync('scripts/_probe_day78c_out.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
