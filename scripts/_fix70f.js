const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_day70.json';
const lines = fs.readFileSync(p, 'utf8').split('\n');
const i = 38;
console.log('HEX HEAD: ' + Buffer.from(lines[i].slice(0, 46), 'utf8').toString('hex'));
const j = 1;
console.log('LINE2 HEX: ' + Buffer.from(lines[j].slice(0, 30), 'utf8').toString('hex'));
console.log('LINE2: ' + JSON.stringify(lines[j]));
