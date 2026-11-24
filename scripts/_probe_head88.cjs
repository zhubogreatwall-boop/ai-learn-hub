const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const mark = 'export const diaryEntries: DiaryEntry[] = [';
const i = s.indexOf(mark);
console.log('marker idx', i);
console.log('entries', (s.match(/  \{\r?\n    day: "/g) || []).length);
console.log('has T-88', s.includes('T-88'));
console.log(JSON.stringify(s.slice(i, i + 260)));
