const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const re = /day: "([^"]+)",\s*\n\s*date: "([^"]+)"/g;
let m, out = [];
while ((m = re.exec(s))) out.push(m[1] + ' @ ' + m[2]);
console.log('entries with date:', out.length);
console.log(out.slice(0, 6).join('\n'));
const ideas = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/ideas.ts', 'utf8');
console.log('ideas id lines:', (ideas.match(/^\s{4}id: /gm) || []).length);
