const fs=require('fs');
const c=fs.readFileSync('app/data/diary.ts','utf8');
const m=[...c.matchAll(/day: "([^"]+)",\n\s*date: "([^"]+)"/g)];
console.log(m.slice(0,15).map(x=>x[1]+' | '+x[2]).join('\n'));
console.log('total entries:', m.length);
