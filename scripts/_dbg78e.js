const fs = require('fs');
const c = fs.readFileSync('app/data/diary.ts', 'utf8');
const lines = c.split('\n');
let depth = 0;
const marks = [];
lines.forEach((raw, k) => {
  const l = raw.replace(/\r$/, '');
  if (/^    day: "/.test(l)) marks.push({ line: k + 1, day: l.trim().slice(0, 28), depthBefore: depth });
  // crude brace counting, ignoring braces inside strings
  let inStr = false;
  for (let x = 0; x < l.length; x++) {
    const ch = l[x];
    if (inStr) {
      if (ch === '\\') { x++; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') depth--;
  }
});
console.log('entries', marks.length);
marks.slice(0, 12).forEach(m => console.log(m.line, m.day, 'depthBefore', m.depthBefore));
console.log('final depth', depth);
