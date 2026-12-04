const fs=require('fs');
const s=fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8');
const m=[...s.matchAll(/day: "([^"]+)"/g)].map(x=>x[1]);
console.log('entries',m.length);
console.log(m.slice(0,3).join(' | '));
const i=s.indexOf('T-97');
console.log(s.slice(i-40,i+600));
