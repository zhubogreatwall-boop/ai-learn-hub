const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const out = {};

const cs = (s) => new Date(s + '+08:00').getTime();

// 1. hermes messages: 2026-10-30 00:00 .. 2026-10-31 03:20
try {
  const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
  const start = Math.floor(cs('2026-10-30T00:00:00') / 1000);
  const end = Math.floor(cs('2026-10-31T03:20:00') / 1000);
  out.window = { start, end };
  out.msgTotal = db.prepare(`SELECT COUNT(*) c FROM messages`).get();
  out.msgs = db.prepare(`SELECT id, session_id, role, tool_name, timestamp, substr(coalesce(content,''),1,320) content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp`).all(start, end);
  out.sessionsWin = db.prepare(`SELECT id, source, session_key, display_name, started_at, ended_at, message_count, tool_call_count, api_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens, title FROM sessions WHERE started_at >= ? AND started_at <= ? ORDER BY started_at`).all(start, end);
  out.lastHuman = db.prepare(`SELECT id, timestamp, substr(coalesce(content,''),1,400) content FROM messages WHERE role = 'user' AND content NOT LIKE '%diary-prompt%' AND content NOT LIKE '%成长日记%' ORDER BY timestamp DESC LIMIT 5`).all();
  out.lastMsg = db.prepare(`SELECT id, role, timestamp, substr(coalesce(content,''),1,200) content FROM messages ORDER BY timestamp DESC LIMIT 1`).get();
  db.close();
} catch (e) { out.msgErr = String(e); }

// 2. openclaw cron runs 10-30
try {
  const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
  const s = cs('2026-10-30T00:00:00');
  const e = cs('2026-10-31T00:00:00');
  out.runs = db.prepare(`SELECT seq, job_id, status, run_at_ms, duration_ms, total_tokens, delivered, delivery_status, substr(coalesce(error,''),1,300) err FROM cron_run_logs WHERE run_at_ms >= ? AND run_at_ms < ? ORDER BY run_at_ms`).all(s, e);
  out.jobs = db.prepare(`SELECT job_id, name, enabled, consecutive_errors, last_run_status, last_run_at_ms, next_run_at_ms FROM cron_jobs`).all();
  out.recent = db.prepare(`SELECT seq, job_id, status, run_at_ms, duration_ms, total_tokens, delivered, substr(coalesce(error,''),1,240) err FROM cron_run_logs ORDER BY run_at_ms DESC LIMIT 20`).all();
  db.close();
} catch (err) { out.openErr = String(err); }

// 3. hermes cron executions
try {
  const db = new DatabaseSync('D:/hermes/cron/executions.db', { readOnly: true });
  out.execs = db.prepare(`SELECT id, job_id, pid, claimed_at, started_at, finished_at, status, substr(coalesce(error,''),1,200) err FROM executions ORDER BY claimed_at DESC LIMIT 10`).all();
  db.close();
} catch (e) { out.execErr = String(e); }

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day79_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('done', Object.keys(out).join(','));
