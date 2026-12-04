const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'app', 'data', 'diary.ts'), 'utf8');
const i = s.indexOf('\u6597\u7bf7 T-87');
console.log('idx', i);
const seg = s.slice(i - 100, i + 5200);
fs.writeFileSync(path.join(__dirname, '_t87_peek_utf8.txt'), seg, 'utf8');
console.log('written', seg.length);
