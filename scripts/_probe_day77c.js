const path = require('path');
const fs = require('fs');
const out = {};
const stateDir = 'D:/state';
const stDir = 'D:/hermes/state';

function walk(dir, depth, acc) {
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return acc; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth > 0) walk(p, depth - 1, acc); }
    else acc.push(p);
  }
  return acc;
}

// openclaw-ish state dirs
const candidates = ['C:/Users/Mechrevo/.openclaw', 'D:/hermes/state', 'D:/hermes/cron'];
const files = [];
for (const c of candidates) files.push(...walk(c, 1, []).filter((f) => /\.(json|sqlite|db)$/i.test(f)));
out.candidateFiles = files.map((f) => {
  try { const s = fs.statSync(f); return { p: f, size: s.size, mtime: s.mtime.toISOString() }; } catch (e) { return { p: f }; }
});

// openclaw cron jobs dir
const ocCron = 'C:/Users/Mechrevo/.openclaw/cron';
if (fs.existsSync(ocCron)) out.ocCron = fs.readdirSync(ocCron);
const ocJobs = 'C:/Users/Mechrevo/.openclaw/cron/jobs.json';
if (fs.existsSync(ocJobs)) {
  const j = JSON.parse(fs.readFileSync(ocJobs, 'utf8'));
  const arr = Array.isArray(j) ? j : j.jobs || [];
  out.ocJobs = arr.map((x) => ({
    id: x.id, name: x.name, enabled: x.enabled, schedule: x.schedule,
    state: x.state || undefined, lastRunAt: x.lastRunAt, lastStatus: x.lastStatus,
    consecutiveErrors: x.consecutiveErrors,
  }));
}
fs.writeFileSync(path.join(__dirname, '_probe_day77c_out.json'), JSON.stringify(out, null, 1), 'utf8');
console.log(JSON.stringify(out, null, 1).slice(0, 12000));
