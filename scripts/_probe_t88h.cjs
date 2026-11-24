const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts';
const s = fs.readFileSync(p, 'utf8');
const i = s.indexOf('    note: "');
const j = s.indexOf('",', i);
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t88_note.txt', s.slice(i + 10, j), 'utf8');
console.log(s.slice(i, i + 300));
