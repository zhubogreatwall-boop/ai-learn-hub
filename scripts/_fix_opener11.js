const fs = require('fs');
const F = 'app/data/diary.ts';
const lines = fs.readFileSync(F, 'utf8').split('\n');
const L = k => lines[k].replace(/\r$/, '');
for (let k = 0; k < lines.length; k++) {
  if (L(k) === '  {' && L(k + 1) === '      },') {
    // replace the pair with the correct object opener
    lines.splice(k, 2, '  {');
    fs.writeFileSync(F, lines.join('\n'), 'utf8');
    console.log('patched stray pair at line', k + 1);
    break;
  }
}
