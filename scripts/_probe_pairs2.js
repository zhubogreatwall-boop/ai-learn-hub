const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const re = /day:\s*"([^"]+)",\s*\r?\n\s*date:\s*"([^"]+)"/g;
let m;
const rows = [];
while ((m = re.exec(s))) rows.push([m[1], m[2]]);
const byDate = {};
for (const [n, d] of rows) {
  byDate[d] = byDate[d] || [];
  byDate[d].push(n);
}
for (const d of Object.keys(byDate).sort()) {
  console.log(d, byDate[d].join(' + '));
}
