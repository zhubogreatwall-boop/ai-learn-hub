const fs=require('fs');
const src=fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8');
const dates=[...src.matchAll(/date: "(\d{4}-\d{2}-\d{2})"/g)].map(m=>m[1]);
const days=[...src.matchAll(/day: "([^"]+)"/g)].map(m=>m[1]);
const byDate={};
dates.forEach((d,i)=>{byDate[d]=(byDate[d]||0)+1;});
const dup=Object.entries(byDate).filter(([k,v])=>v>1);
console.log('entries',dates.length,'distinctDates',Object.keys(byDate).length,'dupDates',JSON.stringify(dup));
console.log('hasDay77',days.includes('Day 77'),'hasT56',days.includes('斗篷 T-56'));
// page count
const dir='D:/ProgramData/boboblog/ai-learn-hub/.next/server/app/daily';
let pages=0;
try{ for(const d of fs.readdirSync(dir)){ if(/^\d{4}-\d{2}-\d{2}$/.test(d)) pages++; } }catch(e){ console.log('no build dir',e.message); }
console.log('builtDailyPages',pages);
