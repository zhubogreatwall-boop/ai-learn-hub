const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const out = {};
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const sc = Math.floor(new Date('2026-10-29T03:00:00+08:00').getTime() / 1000); // 10-29 03:00 CST
const rows = db.prepare(`SELECT id, role, session_id, timestamp, content FROM messages WHERE id >= 12179 AND id <= 12277 ORDER BY id`).all();
out.n = rows.length;
out.roles = rows.reduce((a, r) => (a[r.role] = (a[r.role] || 0) + 1, a), {});
out.sess = [...new Set(rows.map(r => r.session_id))];
out.firstTs = new Date(rows[0].timestamp * 1000).toISOString();
out.lastTs = new Date(rows[rows.length - 1].timestamp * 1000).toISOString();
out.firstContent = (rows[0].content || '').slice(0, 700);
// ghost check: are any of these ids present in the later (10-29 evening) run?
const later = db.prepare(`SELECT MIN(id) a, MAX(id) b, COUNT(*) c FROM messages WHERE timestamp > ?`).get(sc + 3 * 3600 * 10);
out.laterRun = later;
// does the 10-30 window start exactly at 10-29T16:02:19Z?
out.winStartIso = '2026-10-29T16:02:19Z';
// telemetry
const tele = db.prepare(`SELECT COUNT(*) c FROM messages WHERE id >= 12179 AND id <= 12277 AND (observed = 1 OR active = 0)`).get();
out.ghostFlagged = tele;
// tools in ghost window
const th = {};
rows.filter(r => r.role === 'tool').forEach(r => th[r.tool_name || '?'] = 1);
out.histTools = Object.keys(th);
db.close();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_ghost_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log(JSON.stringify(out).slice(0, 900));
