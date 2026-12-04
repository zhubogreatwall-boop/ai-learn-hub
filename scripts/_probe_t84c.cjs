const fs = require('fs');
const path = require('path');

const HERMES = 'D:/hermes';
const out = [];
const w = s => out.push(s);

// 1. errors.log 今日 11-19
w('===== errors.log 2026-11-19 =====');
try {
  const lines = fs.readFileSync(path.join(HERMES, 'logs/errors.log'), 'utf8').split('\n');
  const today = lines.filter(l => l.startsWith('2026-11-19'));
  w('count: ' + today.length);
  today.forEach(l => w(l.slice(0, 400)));
} catch (e) { w('ERR ' + e.message); }

// 2. 项目目录最新
w('\n===== D:/hermes/项目 =====');
let files = 0;
const all = [];
const walk = d => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else {
      files++;
      const st = fs.statSync(p);
      all.push({ p, mtime: st.mtimeMs, size: st.size });
    }
  }
};
try { walk(path.join(HERMES, '项目')); } catch (e) { w('walk err ' + e.message); }
all.sort((a, b) => b.mtime - a.mtime);
w('total files: ' + files);
w('newest 15:');
all.slice(0, 15).forEach(f => w(`${new Date(f.mtime).toLocaleString('zh-CN')}  ${f.size}B  ${f.p}`));
// 今日新增
const dayStart = new Date(2026, 10, 19, 3, 0, 0).getTime();
const dayEnd = new Date(2026, 10, 20, 3, 0, 0).getTime();
const todayFiles = all.filter(f => f.mtime >= dayStart && f.mtime < dayEnd);
w(`new/modified in window: ${todayFiles.length}`);
todayFiles.forEach(f => w(`  ${new Date(f.mtime).toLocaleString('zh-CN')}  ${f.size}B  ${f.p}`));

// 3. 文案提取目录 今日
w('\n===== 文案提取 (window) =====');
try {
  const dirs = fs.readdirSync(path.join(HERMES, '文案提取'), { withFileTypes: true });
  for (const d of dirs) {
    const dp = path.join(HERMES, '文案提取', d.name);
    const st = fs.statSync(dp);
    if (d.isDirectory()) {
      const sub = fs.readdirSync(dp).map(n => {
        const sp = path.join(dp, n);
        const s2 = fs.statSync(sp);
        return { n, m: s2.mtimeMs, size: s2.size };
      });
      const touched = sub.filter(x => x.m >= dayStart && x.m < dayEnd);
      if (touched.length) {
        w(`\n[${d.name}]`);
        touched.forEach(x => w(`  ${new Date(x.m).toLocaleString('zh-CN')} ${x.size}B ${x.n}`));
      }
    }
  }
} catch (e) { w('ERR ' + e.message); }

// 4. tools 目录今日
w('\n===== D:/hermes/tools (window) =====');
try {
  const t = fs.readdirSync(path.join(HERMES, 'tools'), { withFileTypes: true });
  t.forEach(x => {
    const p = path.join(HERMES, 'tools', x.name);
    const s = fs.statSync(p);
    if (s.mtimeMs >= dayStart) w(`${new Date(s.mtimeMs).toLocaleString('zh-CN')} ${s.size}B ${x.name}`);
  });
} catch (e) { w('ERR ' + e.message); }

// 5. VoiceStudio
w('\n===== VoiceStudio =====');
try {
  const p = 'D:/hermes/tools/VoiceStudio';
  if (fs.existsSync(p)) {
    let n = 0, sz = 0;
    const wk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) wk(q); else { n++; sz += fs.statSync(q).size; } } };
    wk(p);
    w(`files ${n} size ${(sz / 1024 / 1024).toFixed(0)}MB`);
  } else w('not exists');
  const bj = 'C:/Users/Mechrevo/AppData/Roaming/VoiceStudio/backend.json';
  if (fs.existsSync(bj)) w('backend.json: ' + fs.readFileSync(bj, 'utf8').slice(0, 500));
} catch (e) { w('ERR ' + e.message); }

// 6. dispatch.sh
w('\n===== dispatch.sh =====');
try {
  const p = 'D:/hermes/scripts/dispatch.sh';
  w(fs.existsSync(p) ? fs.readFileSync(p, 'utf8').slice(0, 3000) : 'not exists');
} catch (e) { w('ERR ' + e.message); }

fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t84_tech.txt', out.join('\n'), 'utf8');
console.log('ok', out.join('\n').length);
