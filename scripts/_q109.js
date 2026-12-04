const fs=require('fs');
const F='app/data/diary.ts';
let c=fs.readFileSync(F,'utf8');
const i=c.indexOf('day: "Day 75"');
if(i<0){console.error('Day 75 block not found');process.exit(1);}
// find start of the object: preceding "  {\n"
const start=c.lastIndexOf('  {\n', i);
// find end: the closing "  },\n" after the block — locate the next 'day: "斗篷 T-52"' and back off
const nextIdx=c.indexOf('day: "斗篷 T-52"');
const endMarker=c.lastIndexOf('  },\n', nextIdx);
if(start<0||endMarker<0){console.error('boundaries not found');process.exit(1);}
console.log('removing bytes', endMarker+6-start);
c=c.slice(0,start)+c.slice(endMarker+6);
fs.writeFileSync(F,c,'utf8');
console.log('removed; Day 75 present?', c.includes('day: "Day 75"'));
