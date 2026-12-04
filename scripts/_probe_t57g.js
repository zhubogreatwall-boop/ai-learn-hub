const fs=require('fs');
const roots=['D:/ProgramData/boboblog/ai-learn-hub/.next/server/app/daily','D:/ProgramData/boboblog/ai-learn-hub/.next/server/app'];
const files=fs.readdirSync(roots[0]).filter(f=>/^\d{4}-\d{2}-\d{2}\.html$/.test(f));
const all=fs.readdirSync(roots[1]);
// find the list page payload
let listHits=0, listFiles=[];
function scan(dir){ for(const e of fs.readdirSync(dir,{withFileTypes:true})){ const p=dir+'/'+e.name; if(e.isDirectory()) continue; if(!/\.(html|rsc|meta)$/.test(e.name)) continue; const t=fs.readFileSync(p,'utf8'); if(t.includes('2026-08-02')) { listFiles.push(p); const c=(t.match(/href="\/daily\/2026-/g)||[]).length; listHits=Math.max(listHits,c);} } }
scan(roots[1]);
console.log('filesWithOldDate', listFiles.length, 'maxLinks', listHits);
// all distinct dates present in built pages vs diary dates
const diaryDates=[...new Set([...fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8').matchAll(/date: "(\d{4}-\d{2}-\d{2})"/g)].map(m=>m[1]))].sort();
const built=files.map(f=>f.slice(0,10)).sort();
const noPage=diaryDates.filter(d=>!built.includes(d));
const extra=built.filter(d=>!diaryDates.includes(d));
console.log('diaryDates',diaryDates.length,'builtPages',built.length,'noPage',JSON.stringify(noPage),'extra',JSON.stringify(extra));
