const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const m = [...s.matchAll(/day: "([^"]+)"/g)].map(x => x[1]);
console.log(m.slice(0, 3).join(' | '));
console.log('total', m.length);
console.log('t64', m.filter(x => x.includes('T-64')).length);
const days = m.filter(x => x.startsWith('Day '));
const ts = m.filter(x => x.includes('T-'));
console.log('days', days.length, 'ts', ts.length);
