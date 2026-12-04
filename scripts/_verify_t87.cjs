const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
console.log('T-87 present:', s.includes('day: "斗篷 T-87"'));
console.log('date:', /day: "斗篷 T-87",\s*\n\s*date: "([^"]+)"/.exec(s)?.[1]);
console.log('entries:', (s.match(/^\s{4}day: "/gm) || []).length);
const i = s.indexOf('day: "斗篷 T-86"');
console.log('T-86 still there at', i);
console.log('file size', s.length);
