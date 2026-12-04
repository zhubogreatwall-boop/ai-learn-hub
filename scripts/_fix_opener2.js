const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
// line index 351 (1-based 352) is the duplicated '      },\r'
const k = 351;
if (lines[k].replace(/\r$/, '') !== '      },') throw new Error('unexpected: ' + JSON.stringify(lines[k]));
lines.splice(k, 1);
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('removed duplicate closer at line', k + 1);
