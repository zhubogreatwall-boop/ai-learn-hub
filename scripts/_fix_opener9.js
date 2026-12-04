const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const L = k => lines[k].replace(/\r$/, '');
let i = -1;
for (let k = 0; k < lines.length; k++) if (L(k).startsWith('    day: "斗篷 T-53",')) { i = k; break; }
if (i < 0) throw new Error('target not found');
console.log('target at', i + 1);
if (L(i - 1) !== '      {') throw new Error('unexpected i-1: ' + L(i - 1));
lines[i - 1] = '      },';
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('turned stray opener into section closer at line', i);
