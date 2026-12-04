const fs=require('fs');
const lines=fs.readFileSync('logs/errors.log','utf8').split('\n');
const pick=lines.filter(l=>/^2026-11-2[23]/.test(l));
console.log('total 11-22/23 lines:',pick.length);
const byDate={};
for(const l of pick){const d=l.slice(0,10);byDate[d]=(byDate[d]||0)+1;}
console.log(JSON.stringify(byDate));
for(const l of pick) console.log(l.slice(0,240));
