const fs = require('fs');
const c = fs.readFileSync('app/data/diary.ts', 'utf8');
const lines = c.split('\n');
let depth = 0, inTemplate = false;
for (let k = 316; k < 360; k++) {
  const l = lines[k].replace(/\r$/, '');
  let inStr = false;
  for (let x = 0; x < l.length; x++) {
    const ch = l[x];
    if (inStr) {
      if (ch === '\\') { x++; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '`') inTemplate = !inTemplate;
    else if (!inTemplate && ch === '{') depth++;
    else if (!inTemplate && ch === '}') depth--;
  }
  console.log(k + 1, depth, JSON.stringify(l.slice(0, 60)));
}
