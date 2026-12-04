// Day 73 取证脚本（本班 10-22 用）：一次性收集证据，输出 JSON
const fs = require('fs');
const { execSync } = require('child_process');
const { DatabaseSync } = require('node:sqlite');
class Database { constructor(p, o) { return new DatabaseSync(p, { readOnly: !!(o && o.readonly) }); } }

const out = {};
function safe(name, fn) {
  try { out[name] = fn(); } catch (e) { out[name] = 'ERR: ' + e.message; }
}
const CST = ms => new Date(ms + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);

// 1. openclaw cron 状态 + 近两天运行
safe('jobs', () => {
  const db = new Database('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readonly: true });
  const rows = db.prepare('SELECT id,name,schedule_json,last_run_status,consecutive_errors,last_delivered,last_run_ms FROM cron_jobs').all();
  db.close();
  return rows;
});

safe('runs', () => {
  const db = new Database('C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite', { readonly: true });
  const rows = db.prepare('SELECT job_id,seq,run_at_ms,status,duration_ms,total_tokens,error,delivered FROM cron_run_logs WHERE run_at_ms > ? ORDER BY run_at_ms DESC LIMIT 40').all(Date.now() - 3 * 86400000);
  db.close();
  return rows.map(r => ({ ...r, cst: CST(r.run_at_ms), error: r.error ? String(r.error).slice(0, 600) : null }));
});

// 2. hermes 对话（10-20 起）
safe('msgs', () => {
  const db = new Database('D:/hermes/state.db', { readonly: true });
  const rows = db.prepare("SELECT id,role,timestamp,content FROM messages WHERE timestamp > ? ORDER BY timestamp ASC").all(Math.floor(Date.parse('2026-10-21T00:00:00+08:00') / 1000));
  const total = db.prepare('SELECT COUNT(*) c, MAX(timestamp) m FROM messages').get();
  db.close();
  return {
    total, last: { ts: CST(total.m * 1000) },
    rows: rows.map(r => ({ id: r.id, role: r.role, ts: CST(r.timestamp * 1000), c: String(r.content).slice(0, 700) })),
  };
});

// 3. hermes cron executions
safe('exec', () => {
  const db = new Database('D:/hermes/cron/executions.db', { readonly: true });
  const rows = db.prepare('SELECT * FROM executions ORDER BY rowid DESC LIMIT 8').all();
  db.close();
  return rows;
});

// 4. 项目盘面最新文件
safe('projects', () => {
  const roots = ['D:/hermes/项目', 'D:/note', 'D:/note2'];
  const result = {};
  for (const r of roots) {
    if (!fs.existsSync(r)) { result[r] = 'missing'; continue; }
    const files = [];
    (function walk(dir, depth) {
      if (depth > 4 || files.length > 800) return;
      let ents = [];
      try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      for (const e of ents) {
        if (e.name.startsWith('.') || e.name === 'node_modules') continue;
        const p = dir + '/' + e.name;
        if (e.isDirectory()) walk(p, depth + 1);
        else { try { const st = fs.statSync(p); files.push({ p, m: st.mtime, s: st.size }); } catch (err) {} }
      }
    })(r, 0);
    files.sort((a, b) => b.m - a.m);
    result[r] = { count: files.length, top: files.slice(0, 10).map(f => ({ p: f.p, m: CST(f.m.getTime()), s: f.s })) };
  }
  return result;
});

// 5. errors.log
safe('errors', () => {
  const f = 'D:/hermes/logs/errors.log';
  if (!fs.existsSync(f)) return 'no file';
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean);
  const today = lines.filter(l => /2026-10-2[12]/.test(l));
  return { total: lines.length, recentCount: today.length, tail: today.slice(-12).map(l => l.slice(0, 240)) };
});

// 6. git
safe('git', () => {
  const cwd = 'D:/ProgramData/boboblog/ai-learn-hub';
  return {
    log: execSync('git log --oneline -5', { cwd, encoding: 'utf8' }),
    status: execSync('git status -sb', { cwd, encoding: 'utf8' }),
    remote: execSync('git ls-remote origin main', { cwd, encoding: 'utf8' }),
  };
});

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_day73_out.json', JSON.stringify(out, null, 2), 'utf8');
console.log('done');

