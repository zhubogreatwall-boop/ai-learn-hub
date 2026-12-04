const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'app', 'data', 'diary.ts'), 'utf8');
const i = s.indexOf('\u6597\u7bf7 T-87');
const seg = s.slice(i + 5200, i + 11000);
fs.writeFileSync(path.join(__dirname, '_t87_peek2_utf8.txt'), seg, 'utf8');
console.log('written', seg.length);
