const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { execSync } = require('child_process');

const HERMES = 'D:/hermes';
const HUB = 'D:/ProgramData/boboblog/ai-learn-hub';
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const startSec = new Date(2026, 10, 19, 3, 0, 0).getTime() / 1000;
const endSec = new Date(2026, 10, 20, 3, 0, 0).getTime() / 1000;
const db = new DatabaseSync(path.join(HERMES, 'state.db'), { readOnly: true });
const q = (s, ...a) => db.prepare(s).all(...a);
const out = [];
const w = s => out.push(s);

// 真人消息
const humans = q(`SELECT id, timestamp, content FROM messages WHERE role='user' AND timestamp >= ? AND timestamp < ? AND content NOT LIKE '[IMPORTANT:%' ORDER BY timestamp`, startSec, endSec);
w('真人消息 ' + humans.length + ' 条');
w('首句 ' + t8(humans[0].timestamp) + ' #' + humans[0].id + ' 「' + humans[0].content.slice(0, 40) + '」');
const last = humans[humans.length - 1];
w('末句 ' + t8(last.timestamp) + ' #' + last.id + ' 「' + last.content.slice(0, 50) + '」');
w('跨度 ' + ((last.timestamp - humans[0].timestamp) / 3600).toFixed(2) + ' 小时');
w('');
humans.forEach(h => w(`${t8(h.timestamp)} #${h.id} ${h.content.split('\n')[0].slice(0, 70)}`));

// 间隔
w('\n间隔 > 30min:');
let prev = null;
for (const h of humans) { if (prev) { const g = (h.timestamp - prev.timestamp) / 60; if (g > 30) w(`  ${t8(prev.timestamp)} -> ${t8(h.timestamp)} = ${g.toFixed(0)}分`); } prev = h; }

// 灵感库条数
const ideas = fs.readFileSync(path.join(HUB, 'app/data/ideas.ts'), 'utf8');
const ids = ideas.match(/rec[a-z0-9]{12}/gi) || [];
w('\nideas record ids: ' + new Set(ids).size);
w('ideas.ts bytes: ' + ideas.length);
// 找 createdAt 2026-11-19
const dateHits = (ideas.match(/2026-11-19/g) || []).length;
w('ideas.ts 中 2026-11-19 出现次数: ' + dateHits);

// course.ts 系列
const course = fs.readFileSync(path.join(HUB, 'app/data/course.ts'), 'utf8');
w('course.ts 中 workbuddy 出现: ' + (course.match(/workbuddy/g) || []).length);
w('course.ts 中 solo-company 出现: ' + (course.match(/solo-company/g) || []).length);

// git
let g = '';
try { g = execSync('git log -1 --format=%h_%s', { cwd: HUB }).toString().trim(); } catch (e) { g = 'ERR'; }
w('\ngit HEAD: ' + g.slice(0, 120));
try {
  const st = execSync('git status --porcelain', { cwd: HUB }).toString().split('\n').filter(Boolean);
  w('git 变更项: ' + st.length);
  w('  修改(M): ' + st.filter(x => x.startsWith(' M')).length + ' 未跟踪(??): ' + st.filter(x => x.startsWith('??')).length);
} catch (e) { w('git status ERR'); }

// 学习站本地探活
const urls = ['/', '/notes/workbuddy-01', '/course/workbuddy/01', '/course/solo-company/01', '/fde', '/ideas'];
w('\n本地站探活:');
for (const u of urls) {
  try {
    const r = execSync(`curl -s -o NUL -w "%{http_code}" --max-time 10 http://127.0.0.1:3000${u}`, { shell: 'cmd.exe' }).toString().trim();
    w(`  ${u} -> ${r}`);
  } catch (e) { w(`  ${u} -> ERR`); }
}

fs.writeFileSync(path.join(HUB, 'scripts/_t84_final.txt'), out.join('\n'), 'utf8');
console.log('ok');
