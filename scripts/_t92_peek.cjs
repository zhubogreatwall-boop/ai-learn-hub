const fs = require('fs');
const src = fs.readFileSync('app/data/diary.ts', 'utf8');
const m = src.match(/day: "[\u6597\u7bf7 ]*T-91"/);
if (!m) { console.log('not found'); process.exit(1); }
console.log('index', m.index);
console.log(src.slice(Math.max(0, m.index - 200), m.index + 900));
