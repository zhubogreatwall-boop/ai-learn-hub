const fs = require('fs');
const F = 'app/data/diary.ts';
let c = fs.readFileSync(F, 'utf8');
let lines = c.split('\n');
const i = lines.findIndex(l => l.startsWith('    day: "斗篷 T-53",'));
console.log('target line', i + 1);
console.log('context:');
for (let k = i - 3; k <= i + 1; k++) console.log(' ', k + 1, JSON.stringify(lines[k]));
// remove the two stray opener lines just inserted (both '      {' with \r)
const a = i - 2, b = i - 1;
if (lines[a].replace(/\r$/, '') === '      {' && lines[b].replace(/\r$/, '') === '      {') {
  lines.splice(a, 2);
  fs.writeFileSync(F, lines.join('\n'), 'utf8');
  console.log('removed two stray openers at', a + 1, b + 1);
} else {
  console.log('NOT removing — pattern differs');
}
