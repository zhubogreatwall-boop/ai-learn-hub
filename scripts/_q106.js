const fs=require('fs');
const c=fs.readFileSync('app/data/diary.ts','utf8');
const m=[...c.matchAll(/day: "([^"]+)",\n\s*date: "([^"]+)",\n\s*title: "([^"]+)",\n\s*intro: "([^"]*)"/g)].slice(0,4);
for(const x of m){console.log('---',x[1],x[2],x[3]);console.log(x[4].slice(0,300));}
