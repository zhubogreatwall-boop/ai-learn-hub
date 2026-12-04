const fs=require('fs');
const names=['A股新手财经知识付费市场研究.md','book-explore.zip'];
function walk(d,depth){ if(depth>4) return;
  let es; try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}
  for(const e of es){ const p=d+'/'+e.name;
    if(e.isDirectory()){ if(!/node_modules/.test(e.name)) walk(p,depth+1); }
    else if(names.some(n=>e.name.includes(n.slice(0,8)))){ const st=fs.statSync(p); console.log(p+' '+st.size+'B '+st.mtime.toISOString()); }
  }
}
walk('D:/hermes/cache',0);
console.log('--- projects dir');
for(const e of fs.readdirSync('D:/hermes/projects')){ const st=fs.statSync('D:/hermes/projects/'+e); console.log(e, st.isDirectory(), new Date(st.mtime).toISOString()); }
