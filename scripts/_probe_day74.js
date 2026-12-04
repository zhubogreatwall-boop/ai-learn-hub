const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const out = {};

// 1. messages window 10-21 00:00 CST .. 10-22 03:20 CST
try {
  const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
  const start = Math.floor(new Date('2026-10-21T00:00:00+08:00').getTime() / 1000);
  const end = Math.floor(new Date('2026-10-22T03:20:00+08:00').getTime() / 1000);
  out.msgCount = db.prepare(`SELECT COUNT(*) c FROM messages`).get();
  out.msgs = db.prepare(`SELECT id, role, timestamp, substr(content,1,400) content FROM messages WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp`).all(start, end);
  out.lastMsg = db.prepare(`SELECT id, role, timestamp, substr(content,1,200) content FROM messages ORDER BY timestamp DESC LIMIT 1`).get();
  db.close();
} catch (e) { out.msgErr = String(e); }

// 2. openclaw cron runs 10-21
try {
  const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
  const s = new Date('2026-10-21T00:00:00+08:00').getTime();
  const e = new Date('2026-10-22T00:00:00+08:00').getTime();
  out.runs = db.prepare(`SELECT id, job_id, seq, status, run_at_ms, duration_ms, total_tokens, delivered, substr(coalesce(error,''),1,300) err FROM runs WHERE run_at_ms >= ? AND run_at_ms < ? ORDER BY run_at_ms`).all(s, e);
  out.jobs = db.prepare(`SELECT id, name, consecutive_errors, last_run_status, next_run_at_ms FROM jobs`).all();
  out.recent = db.prepare(`SELECT id, job_id, seq, status, run_at_ms, duration_ms, total_tokens, delivered, substr(coalesce(error,''),1,200) err FROM runs ORDER BY run_at_ms DESC LIMIT 12`).all();
  db.close();
} catch (err) { out.openErr = String(err); }

// 3. hermes cron executions
try {
  const db = new DatabaseSync('D:/hermes/cron/executions.db', { readOnly: true });
  out.execs = db.prepare(`SELECT id, job_id, claimed_at, finished_at, status, substr(coalesce(error,''),1,200) err FROM executions ORDER BY claimed_at DESC LIMIT 10`).all();
  db.close();
} catch (e) { out.execErr = String(e); }

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day74_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('done', Object.keys(out).join(','));
