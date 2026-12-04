const {execFileSync}=require('child_process');
const fs=require('fs');
const root='D:/ProgramData/boboblog/ai-learn-hub/.next/server/app/daily';
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';
const titles=[...fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8').matchAll(/title: "([^"]+)"/g)].map(m=>m[1]);
const dates=[...new Set([...fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/app/data/diary.ts','utf8').matchAll(/date: "(\d{4}-\d{2}-\d{2})"/g)].map(m=>m[1]))];
const htmls=fs.readdirSync(root).filter(f=>/^\d{4}-\d{2}-\d{2}\.html$/.test(f));
const bodies=htmls.map(f=>fs.readFileSync(root+'/'+f,'utf8'));
const missing=titles.filter(t=>!bodies.some(b=>b.includes(t)));
console.log('entries',titles.length,'pages',htmls.length,'missingTitles',missing.length);
// render check on 10-29
const t0=Date.now();
const dom=execFileSync(CHROME,['--headless','--disable-gpu','--dump-dom','file:///'+root+'/2026-10-29.html'],{encoding:'utf8',maxBuffer:32*1024*1024});
const ms=Date.now()-t0;
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_shot29.txt',dom,'utf8');
const h1=[...dom.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>m[1]);
const tags=[...dom.matchAll(/class="tag tag-(?:gray|accent)">([^<]+)</g)].map(m=>m[1]);
console.log('render29_ms',ms,'bytes',dom.length,'h1',JSON.stringify(h1),'tags',JSON.stringify(tags));
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_verify_t57.json',JSON.stringify({entries:titles.length,pages:htmls.length,missing,render29_ms:ms,domBytes:dom.length,h1,tags},null,1));
