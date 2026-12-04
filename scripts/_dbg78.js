const fs = require('fs');
const F = 'app/data/diary.ts';
const c = fs.readFileSync(F, 'utf8');
const i = c.indexOf('day: "Day 78"');
if (i < 0) throw new Error('Day 78 not found');
// find the end of this entry: next occurrence of '\n  {\n    day: "斗篷 T-58"'
const next = c.indexOf('\n  {\n    day: "斗篷 T-58"', i);
if (next < 0) throw new Error('next entry marker not found');
const seg = c.slice(i, next);
const lines = seg.split('\n');
console.log('segment lines', lines.length);
lines.slice(-8).forEach((l, k) => console.log(lines.length - 8 + k, JSON.stringify(l.slice(0, 80))));
