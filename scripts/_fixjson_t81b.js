const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
const before = s;
s = s.split("\\'C:/Windows/Temp/ideas_all.sql\\'").join("『C:/Windows/Temp/ideas_all.sql』");
s = s.split("`C:\\\\Windows\\\\Temp\\\\...`").join("`C:/Windows/Temp/...`");
s = s.split('`r\\"C:\\\\...\\"`').join('`r"..."`');
s = s.split('`\\"C:/...').join('`"C:/...');
fs.writeFileSync(p, s, 'utf8');
console.log('changed', before !== s);
try { const j = JSON.parse(s); console.log('JSON OK', j.day, j.sections.length, j.sections.reduce((a, x) => a + x.blocks.length, 0)); } catch (e) { console.log('ERR', e.message); }
