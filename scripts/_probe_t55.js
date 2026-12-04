const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');

const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};

const now = new Date();
const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 3, 0, 0);
const start = new Date(end.getTime() - 86400 * 1000);
const s = start.getTime() / 1000;
const e = end.getTime() / 1000;

const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
const out = {};

out.window = { start: t8(s), end: t8(e), startSec: s, endSec: e };
out.total = q('SELECT COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ?', s, e)[0].c;
out.roles = q('SELECT role, COUNT(*) c FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY role', s, e);
out.sessions = q('SELECT session_id, COUNT(*) c, MIN(timestamp) mn, MAX(timestamp) mx FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY session_id', s, e);

out.userMsgs = q("SELECT id, timestamp, session_id, substr(content,1,200) t FROM messages WHERE role='user' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp", s, e)
  .map(r => ({ ...r, t8: t8(r.timestamp) }));

out.humanMsgs = q("SELECT id, timestamp, session_id, substr(content,1,300) t FROM messages WHERE role='user' AND content NOT LIKE '[IMPORTANT:%' AND timestamp >= ? AND timestamp < ? ORDER BY timestamp", s, e)
  .map(r => ({ ...r, t8: t8(r.timestamp) }));

out.lastHumanAll = q("SELECT id, timestamp, substr(content,1,120) t FROM messages WHERE role='user' AND content NOT LIKE '[IMPORTANT:%' ORDER BY timestamp DESC LIMIT 3")
  .map(r => ({ ...r, t8: t8(r.timestamp) }));

out.toolsToday = q("SELECT tool_name, COUNT(*) c FROM messages WHERE role='tool' AND timestamp >= ? AND timestamp < ? GROUP BY tool_name ORDER BY c DESC", s, e);

// 会话成本
out.sessMeta = q('SELECT id, started_at, ended_at, end_reason, message_count, tool_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens, api_call_count, model, title FROM sessions WHERE last_activity_at >= ? ORDER BY last_activity_at', s)
  .map(r => ({ ...r }));

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t55_out.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
