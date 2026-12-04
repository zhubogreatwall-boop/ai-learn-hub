const fs=require('fs');
for (const f of ['_shot27.txt','_shot28.txt']) {
  const t = fs.readFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/'+f,'utf8');
  const h1 = [...t.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>m[1]);
  const tags = [...t.matchAll(/class="tag tag-(?:gray|accent)">([^<]+)</g)].map(m=>m[1]);
  const sep = (t.match(/T-5[0-9]|Day 7[0-9]/g)||[]).length;
  console.log(f, 'bytes', t.length, 'h1', JSON.stringify(h1), 'tags', JSON.stringify(tags), 'markers', sep);
}
