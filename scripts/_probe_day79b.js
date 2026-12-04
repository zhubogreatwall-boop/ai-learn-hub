const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const out = {};
const cs = (s) => Math.floor(new Date(s + '+08:00').getTime() / 1000);
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const s = cs('2026-10-30T00:00:00'), e = cs('2026-10-31T03:20:00');

const rows = db.prepare(`SELECT id, session_id, role, tool_name, timestamp, content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp, id`).all(s, e);
out.count = rows.length;
out.human = rows.filter(r => r.role === 'user').map(r => ({ id: r.id, sid: r.session_id, t: new Date(r.timestamp * 1000).toISOString(), len: (r.content || '').length, head: (r.content || '').slice(0, 1200) }));
out.sessIds = [...new Set(rows.map(r => r.session_id))];
out.sessions = db.prepare(`SELECT id, source, display_name, started_at, ended_at, message_count, tool_call_count, api_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens, title, cwd FROM sessions WHERE id IN (${out.sessIds.map(() => '?').join(',')})`).all(...out.sessIds);
// tool name histogram + tool errors
const th = {};
rows.filter(r => r.role === 'tool').forEach(r => { th[r.tool_name || '(none)'] = (th[r.tool_name || '(none)'] || 0) + 1; });
out.toolHist = th;
out.toolErrs = rows.filter(r => r.role === 'tool' && /"exit_code":\s*(?!0\b)-?\d|exit -1|error":\s*"[^n]/i.test(r.content || '')).slice(0, 60).map(r => ({ id: r.id, t: new Date(r.timestamp * 1000).toISOString(), name: r.tool_name, snip: (r.content || '').replace(/\s+/g, ' ').slice(0, 300) }));
// gaps in human messages
out.humanTimes = rows.filter(r => r.role === 'user').map(r => r.timestamp);
db.close();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day79b_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('rows', rows.length, 'human', out.human.length, 'sess', out.sessIds.length);
