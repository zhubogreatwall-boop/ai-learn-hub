const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const k = 351; // 0-based index of line 352
if (lines[k].replace(/\r$/, '') !== '      {') throw new Error('unexpected: ' + JSON.stringify(lines[k]));
lines.splice(k, 1);
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('dropped stray opener at line', k + 1);
