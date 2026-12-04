const fs=require('fs');
const c=fs.readFileSync('app/data/diary.ts','utf8');
const i=c.indexOf('day: "Day 75"');
const seg=c.slice(i,i+400);
console.log(seg.slice(0,200));
// check headings bytes
for (const h of c.slice(i, i+6000).matchAll(/heading: "([^"]+)"/g)) {
  console.log(h[1], Buffer.from(h[1]).toString('hex').slice(0,16));
}
const count=(c.match(/day: "Day 75"/g)||[]).length;
console.log('occurrences', count);
const m=[...c.matchAll(/day: "([^"]+)",\n\s*date: "([^"]+)"/g)];
console.log(m.slice(0,3).map(x=>x[1]+' '+x[2]).join(' | '), 'total', m.length);
