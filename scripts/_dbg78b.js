const fs = require('fs');
const F = 'app/data/diary.ts';
const c = fs.readFileSync(F, 'utf8');
const i = c.indexOf('day: "Day 78"');
const next = c.indexOf('day: "斗篷 T-58"', i);
const seg = c.slice(i, next);
const bad = [];
for (let k = 0; k < seg.length; k++) {
  const cp = seg.codePointAt(k);
  if (cp < 32 && cp !== 10 && cp !== 13) bad.push({ cp: cp.toString(16), at: k, ctx: seg.slice(Math.max(0, k - 40), k + 20) });
  if (cp === 0x7f) bad.push({ cp: 'del', at: k });
}
console.log('ctrl chars', bad.length);
bad.slice(0, 5).forEach(b => console.log(b.cp, b.at, JSON.stringify(b.ctx)));
console.log('seg len', seg.length);
// count quotes per line
seg.split('\n').forEach((l, k) => {
  const q = (l.match(/"/g) || []).length;
  if (q % 2 !== 0 || q > 4) console.log('odd quotes line', k, q, JSON.stringify(l.slice(0, 60)));
});
