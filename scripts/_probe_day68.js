// Day 68 取证脚本：一次性收集证据，输出 JSON
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { DatabaseSync } = require('node:sqlite');
class Database { constructor(p, o) { return new DatabaseSync(p, { readOnly: !!(o && o.readonly) }); } }

const out = {};
function safe(name, fn) {
  try { out[name] = fn(); } catch (e) { out[name] = 'ERR: ' + e.message; }
}

// 1. openclaw cron 状态
safe('openclawJobs', () => {
  const db = new Database('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readonly: true });
  const jobs = db.prepare('SELECT * FROM cron_jobs').all();
  const res = jobs.map(j => ({
    id: j.id, name: j.name, schedule: j.schedule_json || j.schedule,
    last_run_status: j.last_run_status, consecutive_errors: j.consecutive_errors,
    last_delivered: j.last_delivered, last_run_ms: j.last_run_ms,
  }));
  db.close();
  return res;
});

safe('openclawRuns', () => {
  const db = new Database('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readonly: true });
  const rows = db.prepare(`SELECT job_id, seq, run_at_ms, status, duration_ms, total_tokens, error, delivered FROM cron_run_logs WHERE run_at_ms > ? ORDER BY run_at_ms DESC LIMIT 60`).all(Date.now() - 3 * 86400000);
  db.close();
  return rows.map(r => ({ ...r, cst: new Date(r.run_at_ms + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19) }));
});

safe('cronCols', () => {
  const db = new Database('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readonly: true });
  const c = db.prepare("PRAGMA table_info(cron_run_logs)").all().map(x => x.name);
  db.close();
  return c;
});

// 2. hermes 真人消息
safe('hermesMessages', () => {
  const db = new Database('D:/hermes/state.db', { readonly: true });
  const cols = db.prepare('PRAGMA table_info(messages)').all().map(x => x.name);
  const rows = db.prepare(`SELECT * FROM messages WHERE role='user' AND timestamp > ? ORDER BY timestamp DESC LIMIT 40`).all(Math.floor(Date.now() / 1000) - 4 * 86400);
  db.close();
  return { cols, rows: rows.map(r => ({ id: r.id, ts: new Date(r.timestamp * 1000 + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19), preview: String(r.content).slice(0, 90) })) };
});

// 3. hermes cron executions
safe('hermesExec', () => {
  const db = new Database('D:/hermes/cron/executions.db', { readonly: true });
  const rows = db.prepare('SELECT * FROM executions ORDER BY rowid DESC LIMIT 10').all();
  db.close();
  return rows;
});

// 4. 项目盘面最新文件
safe('projects', () => {
  const roots = ['D:/hermes', 'D:/note', 'D:/note2'];
  const result = {};
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    const files = [];
    (function walk(dir, depth) {
      if (depth > 3 || files.length > 400) return;
      let ents = [];
      try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      for (const e of ents) {
        if (e.name.startsWith('.') || e.name === 'node_modules') continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p, depth + 1);
        else { try { const st = fs.statSync(p); files.push({ p, m: st.mtime }); } catch (err) {} }
      }
    })(r, 0);
    files.sort((a, b) => b.m - a.m);
    result[r] = files.slice(0, 6).map(f => ({ p: f.p.replace(/\\/g, '/'), m: new Date(f.m.getTime() + 8 * 3600000).toISOString().slice(0, 16) }));
  }
  return result;
});

// 5. errors.log 今天
safe('errorsLog', () => {
  const f = 'D:/hermes/logs/errors.log';
  if (!fs.existsSync(f)) return 'no file';
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean);
  return { total: lines.length, tail: lines.slice(-15).map(l => l.slice(0, 200)) };
});

// 6. git 状态
safe('git', () => {
  const cwd = 'D:/ProgramData/boboblog/ai-learn-hub';
  return {
    log: execSync('git log --oneline -3', { cwd, encoding: 'utf8' }),
    status: execSync('git status -sb', { cwd, encoding: 'utf8' }),
    remote: execSync('git ls-remote origin main', { cwd, encoding: 'utf8' }),
  };
});

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day68_out.json', JSON.stringify(out, null, 2), 'utf8');
console.log('done');


