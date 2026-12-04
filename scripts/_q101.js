const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const out = {};
const tzOff = 8 * 3600 * 1000;
const fmt = (ms) => new Date(ms + tzOff).toISOString().replace('T', ' ').slice(0, 19);

// executions
try {
  const db = new DatabaseSync('D:/hermes/cron/executions.db', { readOnly: true });
  out.execs = db.prepare(`SELECT job_id, claimed_at, finished_at, status, substr(coalesce(error,''),1,200) err FROM executions ORDER BY claimed_at DESC LIMIT 8`).all();
  db.close();
} catch (e) { out.execErr = String(e); }

// openclaw extra: task_runs / ingress on 10-21
try {
  const db = new DatabaseSync('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readOnly: true });
  out.taskRuns = db.prepare(`SELECT task_id, task_kind, status, created_at, substr(coalesce(task,''),1,120) task FROM task_runs ORDER BY created_at DESC LIMIT 5`).all();
  out.ingress = db.prepare(`SELECT COUNT(*) c FROM channel_ingress_events`).get();
  out.seq84 = db.prepare(`SELECT seq, status, duration_ms, total_tokens, substr(coalesce(error,''),1,300) err, delivery_status FROM cron_run_logs WHERE seq=84 ORDER BY run_at_ms DESC LIMIT 1`).get();
  db.close();
} catch (e) { out.ocErr = String(e); }

// 项目 盘面
function walk(dir, acc, depth) {
  if (depth > 3) return acc;
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return acc; }
  for (const en of ents) {
    const fp = path.join(dir, en.name);
    try {
      const st = fs.statSync(fp);
      if (en.isDirectory()) walk(fp, acc, depth + 1);
      else acc.push({ p: fp.replace(/\\/g, '/'), size: st.size, mtime: fmt(st.mtimeMs) });
    } catch (e) {}
  }
  return acc;
}
const files = walk('D:/hermes/项目', [], 0);
files.sort((a, b) => b.mtime.localeCompare(a.mtime));
out.projCount = files.length;
out.projTop = files.slice(0, 8);
out.proj10_21 = files.filter(f => f.mtime >= '2026-10-21 00:00:00');

// D:/hermes 最近文件（排除库/日志）
const recent = [];
function walk2(dir, depth) {
  if (depth > 2) return;
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const en of ents) {
    if (/^(node_modules|\.git|logs|state\.db|cron|memory|sessions)/.test(en.name)) continue;
    const fp = path.join(dir, en.name);
    try {
      const st = fs.statSync(fp);
      if (en.isDirectory()) walk2(fp, depth + 1);
      else if (st.mtimeMs > new Date('2026-10-21T00:00:00+08:00').getTime()) recent.push({ p: fp.replace(/\\/g, '/'), size: st.size, mtime: fmt(st.mtimeMs) });
    } catch (e) {}
  }
}
walk2('D:/hermes', 0);
out.hermesNew = recent.sort((a, b) => b.mtime.localeCompare(a.mtime)).slice(0, 20);

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_q101_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');
