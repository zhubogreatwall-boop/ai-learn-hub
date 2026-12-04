const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const L = k => lines[k].replace(/\r$/, '');
let i = -1;
for (let k = 0; k < lines.length; k++) if (L(k).startsWith('    day: "斗篷 T-53",')) { i = k; break; }
if (i < 0) throw new Error('target not found');
console.log('target at', i + 1);
for (let k = i - 6; k <= i + 1; k++) console.log(' ', k + 1, JSON.stringify(L(k)));
// expected: ... blocks: [ , ], }, {  then day:
if (L(i - 4) !== '        blocks: [') throw new Error('unexpected i-4');
if (L(i - 3) !== '        ],') throw new Error('unexpected i-3');
if (L(i - 2) !== '      },') throw new Error('unexpected i-2: ' + L(i - 2));
if (L(i - 1) !== '      {') throw new Error('unexpected i-1: ' + L(i - 1));
// delete the stray section closer (i-2) AND the object opener (i-1); a single '},' between blocks and day: is what the file expects here
lines.splice(i - 2, 2);
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('removed lines', i - 1, 'and', i);
