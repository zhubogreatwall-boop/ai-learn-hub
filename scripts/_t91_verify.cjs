const fs = require('fs');
const src = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const marker = 'export const diaryEntries: DiaryEntry[] = [';
const start = src.indexOf(marker) + marker.length;
// extract first object
const body = src.slice(start);
const end = body.indexOf('\n  },\n');
const objSrc = body.slice(0, end + 5);
const entry = eval('(' + objSrc.trim().replace(/,$/, '') + ')');
console.log('day', entry.day, 'sections', entry.sections.length, 'author', entry.author, 'note_len', entry.note.length);
let chars = 0;
entry.sections.forEach((s, i) => { const c = s.blocks.join('').length; chars += c; console.log(i, s.heading.slice(0, 40), s.blocks.length, c); });
console.log('total block chars', chars, 'intro', entry.intro.length);
