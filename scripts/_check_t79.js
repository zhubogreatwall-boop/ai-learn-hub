const fs = require('fs');
const s = fs.readFileSync('app/data/diary.ts', 'utf8');
const re = /day: "(Day (\d+))",\s*\n\s*date: "([\d-]+)",\s*\n\s*title: "([^"]*)"/g;
const days = [...s.matchAll(re)].map(m => ({ d: m[1], n: +m[2], date: m[3], title: m[4] }));
console.log('count', days.length, 'maxN', Math.max(...days.map(x => x.n)));
console.log('hasDay43', days.some(x => x.n === 43));
console.log('recent:', days.filter(x => x.date >= '2026-11-05').map(x => x.n + ':' + x.date).join(' '));
const ts = [...s.matchAll(/day: "(?:斗篷 )?T-(\d+)"/g)].map(m => +m[1]);
console.log('T count', ts.length, 'maxT', Math.max(...ts));
// ideas.ts count
const id = fs.readFileSync('app/data/ideas.ts', 'utf8');
const n = [...id.matchAll(/id: "/g)].length;
console.log('ideas entries-ish', n);
