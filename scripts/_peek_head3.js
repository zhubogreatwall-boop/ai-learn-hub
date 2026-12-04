const fs = require('fs');
const path = process.env.TEMP + '\\diary_head.ts';
const c = fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const lines = c.split(/\r?\n/);
for (let k = 313; k <= 320; k++) console.log(k + 1, JSON.stringify(lines[k]));
