const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const i = lines.findIndex(l => l.startsWith('    day: "斗篷 T-53",'));
// expected: i-3 '        ],'  i-2 '      },'  i-1 '      {'
const L = k => lines[k].replace(/\r$/, '');
console.log('i-3', JSON.stringify(L(i - 3)));
console.log('i-2', JSON.stringify(L(i - 2)));
console.log('i-1', JSON.stringify(L(i - 1)));
if (L(i - 1) !== '      {') throw new Error('opener not immediately before');
// remove ONLY the closer at i-2 (then Day 76's sections array closes directly into the T-53 object)
const spliceAt = i - 2;
lines.splice(spliceAt, 1);
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('removed duplicate section closer at', spliceAt + 1);
