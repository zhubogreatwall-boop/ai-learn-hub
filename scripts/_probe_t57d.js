const fs=require('fs');
const root='D:/ProgramData/boboblog/ai-learn-hub/.next/server/app/daily';
const names=fs.readdirSync(root);
console.log('names:',names.filter(n=>/^\d{4}-/.test(n)).join(' '));
const htmls=names.filter(n=>n.endsWith('.html'));
const titles=[...fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8').matchAll(/title: "([^"]+)"/g)].map(m=>m[1]);
const bodies=htmls.map(f=>fs.readFileSync(root+'/'+f,'utf8'));
let miss=[];
for(const t of titles){ if(!bodies.some(b=>b.includes(t))) miss.push(t); }
console.log('htmlFiles',htmls.length,'titles',titles.length,'missing',miss.length);
console.log(miss.slice(0,80).join(', '));
