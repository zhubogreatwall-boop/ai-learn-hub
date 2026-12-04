const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
const count = (s.match(/\\`/g) || []).length;
s = s.split('\\`').join('`');
fs.writeFileSync(p, s, 'utf8');
console.log('replaced', count);
try { JSON.parse(s); console.log('JSON OK'); } catch (e) { console.log('ERR', e.message); }
