const fs=require('fs');
const t=fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_shot29.txt','utf8');
for(const k of ['回执','秒表','六种规格','91 行']){ const i=t.indexOf(k); console.log(k, i>=0?'FOUND':'MISSING'); }
const i=t.indexOf('回执'); if(i>=0) console.log(t.slice(Math.max(0,i-160),i+160));
const ps=(t.match(/<p class="text-\[13.5px\]/g)||[]).length;
const arts=(t.match(/<article class="card"/g)||[]).length;
console.log('blocks(13.5px)',ps,'cards',arts);
