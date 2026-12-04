const fs=require('fs');
const s=fs.readFileSync('app/data/ideas.ts','utf8');
const m=s.match(/id:\s*"rec/g);
console.log('ideas ids:', m?m.length:'n/a');
const head=s.split('\n').slice(0,8).join('\n');
console.log(head);
