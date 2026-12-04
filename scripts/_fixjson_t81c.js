const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
s = s.split('`r\\"...\\"`').join('`r"..."`');
s = s.split('`\\"C:/...\\\\\\"`').join('`"C:/..."`');
fs.writeFileSync(p, s, 'utf8');
try { const j = JSON.parse(s); console.log('JSON OK', j.day, j.sections.length, j.sections.reduce((a, x) => a + x.blocks.length, 0)); } catch (e) { console.log('ERR', e.message, JSON.stringify(s.slice(2330, 2450))); }
