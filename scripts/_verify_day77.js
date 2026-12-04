const fs = require('fs');
const s = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts', 'utf8');
const count = (needle) => s.split(needle).length - 1;
console.log('Day 77 count =', count('day: "Day 77"'));
console.log('Day 76 count =', count('day: "Day 76"'));
console.log('T-54 count =', count('day: "斗篷 T-54"'));
const marker = 'export const diaryEntries: DiaryEntry[] = [';
const idx = s.indexOf(marker) + marker.length;
console.log('HEAD:', s.slice(idx, idx + 160).replace(/\r?\n/g, ' | '));
// 顺序校验：前两篇应是 Day 77、斗篷 T-54
const order = [...s.matchAll(/day:\s*"([^"]+)"/g)].slice(1, 4).map((m) => m[1]);
console.log('order:', order.join(' -> '));
