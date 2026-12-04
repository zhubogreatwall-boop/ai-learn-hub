const fs = require('fs');
const F = 'app/data/diary.ts';
const raw = fs.readFileSync(F, 'utf8');
const lines = raw.split('\n');
const idx = lines.findIndex(l => l.startsWith('     {') && !l.startsWith('      {'));
if (idx < 0) throw new Error('malformed opener not found');
if (lines[idx].replace(/\r$/, '') !== '     {') throw new Error('unexpected content: ' + JSON.stringify(lines[idx]));
// verify previous line is the Day 76 section-closing of sections array
console.log('before:', JSON.stringify(lines[idx - 1]));
console.log('fixing line', idx + 1, JSON.stringify(lines[idx]));
lines[idx] = '      },\r\n      {\r';
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('done');
