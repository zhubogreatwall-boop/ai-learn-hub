const fs=require('fs');
const c=fs.readFileSync('app/data/diary.ts','utf8');
const i=c.indexOf('day: "Day 74"');
const j=c.indexOf('day: "斗篷 T-51"');
const body=c.slice(i,j);
// print headings
for(const h of body.matchAll(/heading: "([^"]+)"/g)) console.log('H:',h[1]);
console.log('LEN', body.length);
// sample paragraph style
const blocks=[...body.matchAll(/\n\s+"(.*)",\n/g)].slice(0,6);
for(const b of blocks) console.log('B:',b[1].slice(0,400));
