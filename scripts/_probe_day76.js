const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const out = {};

// 1. hermes messages: 2026-10-23 00:00 .. 2026-10-24 03:20 CST
try {
  const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
  const start = Math.floor(new Date('2026-10-23T00:00:00+08:00').getTime() / 1000);
  const end = Math.floor(new Date('2026-10-24T03:20:00+08:00').getTime() / 1000);
  out.window = { start, end };
  out.msgTotal = db.prepare(`SELECT COUNT(*) c FROM messages`).get();
  out.msgs = db.prepare(`SELECT id, role, timestamp, substr(content,1,300) content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp`).all(start, end);
  out.sessionsWin = db.prepare(`SELECT id, source, session_key, display_name, started_at, ended_at, message_count, title FROM sessions WHERE started_at >= ? AND started_at <= ? ORDER BY started_at`).all(start, end);
  out.lastHuman = db.prepare(`SELECT id, role, timestamp, substr(content,1,300) content FROM messages WHERE role = 'user' AND content NOT LIKE '%成长日记%' ORDER BY timestamp DESC LIMIT 3`).all();
  out.lastMsg = db.prepare(`SELECT id, role, timestamp, substr(content,1,200) content FROM messages ORDER BY timestamp DESC LIMIT 1`).get();
  db.close();
} catch (e) { out.msgErr = String(e); }

// 2. openclaw cron: runs for 10-23
try {
  const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
  const s = new Date('2026-10-23T00:00:00+08:00').getTime();
  const e = new Date('2026-10-24T00:00:00+08:00').getTime();
  out.runs = db.prepare(`SELECT seq, job_id, status, run_at_ms, duration_ms, total_tokens, delivered, substr(coalesce(error,''),1,300) err FROM cron_run_logs WHERE run_at_ms >= ? AND run_at_ms < ? ORDER BY run_at_ms`).all(s, e);
  out.jobs = db.prepare(`SELECT job_id, name, enabled, consecutive_errors, last_run_status, next_run_at_ms FROM cron_jobs`).all();
  out.recent = db.prepare(`SELECT seq, job_id, status, run_at_ms, duration_ms, total_tokens, delivered, substr(coalesce(error,''),1,200) err FROM cron_run_logs ORDER BY run_at_ms DESC LIMIT 16`).all();
  db.close();
} catch (err) { out.openErr = String(err); }

// 3. hermes cron executions latest
try {
  const db = new DatabaseSync('D:/hermes/cron/executions.db', { readOnly: true });
  out.execs = db.prepare(`SELECT id, job_id, claimed_at, finished_at, status, substr(coalesce(error,''),1,200) err FROM executions ORDER BY claimed_at DESC LIMIT 8`).all();
  db.close();
} catch (e) { out.execErr = String(e); }

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day76_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('done', Object.keys(out).join(','));
