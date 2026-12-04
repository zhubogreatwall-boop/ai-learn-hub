const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const out = {};

const cs = (s) => new Date(s + '+08:00').getTime();
const start = Math.floor(cs('2026-11-08T03:00:00') / 1000);
const end = Math.floor(cs('2026-11-09T03:00:00') / 1000);
out.window = { start, end };

// 1. hermes messages in window
try {
  const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
  out.msgs = db.prepare(`SELECT id, session_id, role, tool_name, timestamp, length(coalesce(content,'')) len, substr(coalesce(content,''),1,600) content FROM messages WHERE timestamp >= ? AND timestamp < ? ORDER BY timestamp`).all(start, end);
  out.sessCount = db.prepare(`SELECT session_id, COUNT(*) c, MIN(timestamp) a, MAX(timestamp) b FROM messages WHERE timestamp >= ? AND timestamp < ? GROUP BY session_id`).all(start, end);
  out.lastMsg = db.prepare(`SELECT id, role, timestamp, substr(coalesce(content,''),1,300) content FROM messages ORDER BY timestamp DESC LIMIT 3`).all();
  out.lastHumanAll = db.prepare(`SELECT id, timestamp, substr(coalesce(content,''),1,300) content FROM messages WHERE role='user' ORDER BY timestamp DESC LIMIT 12`).all();
  db.close();
} catch (e) { out.msgErr = String(e); }

// 2. openclaw cron
try {
  const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
  const s = cs('2026-11-08T00:00:00');
  const e = cs('2026-11-09T00:00:00');
  out.runs = db.prepare(`SELECT seq, job_id, status, run_at_ms, duration_ms, total_tokens, delivered, delivery_status, substr(coalesce(error,''),1,300) err FROM cron_run_logs WHERE run_at_ms >= ? AND run_at_ms < ? ORDER BY run_at_ms`).all(s, e);
  out.jobs = db.prepare(`SELECT job_id, name, enabled, consecutive_errors, last_run_status, last_run_at_ms, next_run_at_ms FROM cron_jobs`).all();
  db.close();
} catch (err) { out.openErr = String(err); }

// 3. cwd / project files
try {
  out.git = {};
  const { execSync } = require('child_process');
  out.git.status = execSync('git status --porcelain', { cwd: 'D:/ProgramData/boboblog/ai-learn-hub', encoding: 'utf8' }).split('\n').length - 1;
  out.git.head = execSync('git log --oneline -8', { cwd: 'D:/ProgramData/boboblog/ai-learn-hub', encoding: 'utf8' });
} catch (e) { out.gitErr = String(e); }

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t73_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('done', Object.keys(out).join(','), 'msgs=', (out.msgs||[]).length);
