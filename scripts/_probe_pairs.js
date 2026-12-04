const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const re = /day:\s*"([^"]+)",\s*\r?\n\s*date:\s*"([^"]+)"/g;
let m;
const rows = [];
while ((m = re.exec(s))) rows.push(m[1] + '  ' + m[2]);
console.log(rows.slice(0, 8).join('\n'));
console.log('--- total', rows.length);
const byDate = {};
for (const r of rows) {
  const [, d] = r.split(/\s+/);
  byDate[d] = (byDate[d] || 0) + 1;
}
console.log(JSON.stringify(Object.entries(byDate).sort().filter(([d]) => d >= '2026-10-10')));
