const fs = require('fs');
const c = fs.readFileSync('app/data/diary.ts', 'utf8');
const lines = c.split('\n');
let depth = 0, inStr = false, inTpl = false;
const marks = [];
for (let k = 0; k < lines.length; k++) {
  const l = lines[k];
  inStr = false;
  for (let x = 0; x < l.length; x++) {
    const ch = l[x];
    if (inStr) {
      if (ch === '\\') { x++; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '/' && l[x + 1] === '/') break;
    else if (ch === '{') depth++;
    else if (ch === '}') depth--;
  }
  if (/^    day: "/.test(l)) marks.push({ k: k + 1, d: depth, day: l.trim().slice(0, 24) });
}
console.log('entries', marks.length, 'final depth', depth);
let prev = null;
marks.forEach(m => {
  if (prev && m.d !== prev.d) console.log('depth change at', m.k, m.day, prev.d, '->', m.d);
  prev = m;
});
marks.slice(0, 20).forEach(m => console.log(m.k, m.d, m.day));
