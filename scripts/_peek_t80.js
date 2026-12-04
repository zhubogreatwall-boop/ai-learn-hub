const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const i = s.indexOf('"斗篷 T-80"');
console.log(s.slice(Math.max(0, i - 120), i + 4200));
