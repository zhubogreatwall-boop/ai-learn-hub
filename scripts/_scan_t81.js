const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_t81.json';
let s = fs.readFileSync(p, 'utf8');
let bad = [];
let n = 0;
for (let i = 0; i < s.length - 1; i++) {
  if (s[i] === '\\' && !'"\\/bfnrtu'.includes(s[i + 1])) { bad.push('pos ' + i + ' ctx ' + JSON.stringify(s.slice(i - 30, i + 20))); n++; }
}
console.log('bad escapes', n);
console.log(bad.join('\n'));
