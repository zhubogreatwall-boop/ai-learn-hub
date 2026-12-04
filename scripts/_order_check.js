const fs = require('fs');
const src = fs.readFileSync('app/data/diary.ts', 'utf8');
const re = /day: "([^"]+)",\r?\n\s*date: "([^"]+)",\r?\n\s*title: "([^"]+)"/g;
let m; const rows = [];
while ((m = re.exec(src))) rows.push({ day: m[1], date: m[2], title: m[3] });
console.log('entries', rows.length);
console.log('--- inversions (same-series neighbours out of date order) ---');
for (let i = 0; i < rows.length - 1; i++) {
  const a = rows[i], b = rows[i + 1];
  const cap = a.day.startsWith('Day ') && b.day.startsWith('Day ');
  const cape = a.day.startsWith('斗篷') && b.day.startsWith('斗篷');
  if ((cap || cape) && a.date > b.date) console.log(' ', a.day, a.date, '(before)', b.day, b.date);
}
console.log('--- first 8 ---');
rows.slice(0, 8).forEach(r => console.log(' ', r.day, r.date, r.title));
console.log('--- dates with 2 entries ---');
const byDate = {};
rows.forEach(r => (byDate[r.date] = (byDate[r.date] || []).concat(r.day)));
Object.entries(byDate).filter(([, v]) => v.length > 1).forEach(([d, v]) => console.log(' ', d, v.join(' + ')));
