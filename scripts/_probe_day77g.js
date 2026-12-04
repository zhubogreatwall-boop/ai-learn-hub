const fs = require('fs');
const b = 'D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts';
let s = fs.readFileSync(b, 'utf8');
const starts = [...s.matchAll(/\n  \{\n    day: "([^"]+)",\n    date: "([^"]+)"/g)];
const idx = starts.map((m) => ({ day: m[1], date: m[2], i: m.index, contentStart: m.index + m[0].length }));
const end = s.indexOf('\n];');
const segs = [];
for (let k = 0; k < idx.length; k++) {
  segs.push({ day: idx[k].day, date: idx[k].date, text: s.slice(idx[k].i, k + 1 < idx.length ? idx[k + 1].i : end) });
}
let fixed = 0;
const out = [];
for (const sg of segs) {
  const m = sg.text.match(/\n    date: "([^"]+)"/);
  let d = m[1];
  const mm = sg.day.match(/^(?:Day|斗篷 T-)(\d+)$/);
  const sm = sg.day.match(/^斗篷 T-(\d+)$/);
  let target = null;
  if (mm) {
    const n = Number(mm[1]);
    target = sm ? '2026-10-24' : null;
  }
  out.push({ day: sg.day, date: d });
}
fs.writeFileSync(__dirname + '/_dates.json', JSON.stringify(out, null, 0), 'utf8');
const tail = out.slice(0, 6);
console.log(JSON.stringify(tail, null, 1));
