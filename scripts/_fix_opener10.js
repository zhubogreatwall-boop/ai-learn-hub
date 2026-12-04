const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const L = k => lines[k].replace(/\r$/, '');
let i = -1;
for (let k = 0; k < lines.length; k++) if (L(k).startsWith('    day: "斗篷 T-53",')) { i = k; break; }
if (i < 0) throw new Error('target not found');
if (L(i - 1) !== '      },') throw new Error('i-1 unexpected: ' + L(i - 1));
if (L(i - 2) !== '        ],') throw new Error('i-2 unexpected: ' + L(i - 2));
lines.splice(i - 1, 0, '  {');
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('inserted object opener at line', i);
