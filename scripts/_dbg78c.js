const fs = require('fs');
const c = fs.readFileSync('app/data/diary.ts', 'utf8');
const i = c.indexOf('day: "Day 78"');
const nx = c.indexOf('day: "斗篷 T-58"');
const seg = c.slice(i, nx);
const lines = seg.split('\n');
lines.forEach((l, k) => {
  const subs = (l.match(/\\`/g) || []).length;
  const esc = (l.match(/\\"/g) || []).length;
  const bal = (l.match(/"/g) || []).length;
  console.log(k, 'bt:' + subs, 'escq:' + esc, 'q:' + bal, JSON.stringify(l.slice(0, 50)));
});
