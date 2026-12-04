const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_day70.json';
const lines = fs.readFileSync(p, 'utf8').split('\n');
for (let i = 0; i < lines.length; i++) {
  console.log(String(i + 1).padStart(2) + ' [' + lines[i].length + '] ' + JSON.stringify(lines[i].slice(0, 40)));
}
