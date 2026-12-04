const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
const bad = '11:28:02 一个 patch 把 `r\\"...\\"` 全换成 `\\"C:/...\\\\\\"`，';
const good = '11:28:02 一个 patch 把字符串里的反斜杠路径换成斜杠路径，';
if (!s.includes(bad)) { console.log('pattern not found'); process.exit(1); }
s = s.replace(bad, good);
fs.writeFileSync(p, s, 'utf8');
try { const j = JSON.parse(s); console.log('JSON OK', j.day, j.sections.length, j.sections.reduce((a, x) => a + x.blocks.length, 0)); } catch (e) { console.log('ERR', e.message); }
