const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
// insert a '      {' line before the '    day: "斗篷 T-53",' line
const idx = lines.findIndex(l => l.startsWith('    day: "斗篷 T-53",'));
if (idx < 0) throw new Error('target line not found');
if (!lines[idx - 1].trim().startsWith('},')) throw new Error('unexpected previous line: ' + JSON.stringify(lines[idx - 1]));
lines.splice(idx, 0, '      {\r');
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('inserted opener before line', idx + 1);
