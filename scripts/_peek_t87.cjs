const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const m = [...s.matchAll(/note: "([^"]{0,400})/g)];
console.log('note count', m.length);
for (const x of m.slice(0, 2)) console.log('---\n' + x[1]);
