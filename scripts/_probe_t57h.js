const fs=require('fs');
const lines=fs.readFileSync('D:/hermes/logs/errors.log','utf8').split(/\r?\n/);
const today=lines.filter(l=>l.startsWith('2026-10-28')).length;
const y=lines.filter(l=>l.startsWith('2026-10-27')).length;
// dept distribution today: count 'Tool X returned error' and tool names
const tools={};
for(const l of lines){ if(!l.startsWith('2026-10-28')) continue; const m=l.match(/Tool (\w+) returned error/); if(m) tools[m[1]]=(tools[m[1]]||0)+1; }
const named={};
for(const l of lines){ if(!l.startsWith('2026-10-28')) continue; const m=l.match(/agent\.\w+: (.*) returned error/); if(m) named[m[1]]=(named[m[1]]||0)+1; }
console.log('today',today,'yesterday',y,'total',lines.length);
console.log('toolErrs',JSON.stringify(tools));
console.log('anyErrs',JSON.stringify(named));
// time distribution
const ts={};
for(const l of lines){ if(!l.startsWith('2026-10-28')) continue; const m=l.match(/^(2026-10-28 \d{2})/); if(m) ts[m[1]]=(ts[m[1]]||0)+1; }
console.log('byHour',JSON.stringify(ts));
// unique error heads
const heads=new Set();
for(const l of lines){ if(!l.startsWith('2026-10-28')) continue; const m=l.match(/^(2026-10-28 [\d:,]+) WARNING \[[^\]]+\] ([^:]+):/); if(m) heads.add(m[1].slice(11,16)+' '+m[2]); }
console.log([...heads].join(' | ').slice(0,3000));
