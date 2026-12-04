const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
const startMark = '11:28:02 一个 patch 把 ';
const endMark = '，11:28:05 跑通';
const i = s.indexOf(startMark);
const j = s.indexOf(endMark, i);
console.log('i', i, 'j', j, JSON.stringify(s.slice(i, j + 10)));
if (i < 0 || j < 0) process.exit(1);
s = s.slice(0, i) + '11:28:02 一个 patch 把字符串里的反斜杠路径全部换成斜杠路径' + s.slice(j);
fs.writeFileSync(p, s, 'utf8');
try { const o = JSON.parse(s); console.log('JSON OK', o.day, o.sections.length, o.sections.reduce((a, x) => a + x.blocks.length, 0)); } catch (e) { console.log('ERR', e.message); }
