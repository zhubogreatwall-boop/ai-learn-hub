const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'app', 'data', 'diary.ts'), 'utf8');
const i = s.indexOf('export const diaryEntries');
fs.writeFileSync(path.join(__dirname, '_t89_head.txt'), s.slice(i, i + 900), 'utf8');
console.log('entries', (s.match(/day: "/g) || []).length);
