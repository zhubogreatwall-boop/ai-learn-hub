const fs=require('fs');
const p='D:/hermes/文案提取';
const want=['小红书-DanKoe','小红书-韩国读书','小红书-左脑中风'];
for(const d of want){
  const dir=p+'/'+d;
  try{
    for(const f of fs.readdirSync(dir)){
      const st=fs.statSync(dir+'/'+f);
      console.log(d+'/'+f+' '+st.size+'B '+st.mtime.toISOString());
    }
  }catch(e){console.log(d+' ERR '+e.message)}
}
// feishu hook script + env keys
console.log('--- feishu_hook.py exists:', fs.existsSync('D:/hermes/scripts/feishu_hook.py'));
const env=fs.readFileSync('D:/hermes/.env','utf8').split('\n').filter(l=>l.startsWith('FEISHU_HOOK')||l.startsWith('FEISHU_GROUP_POLICY')||l.startsWith('FEISHU_ALLOW_ALL')).map(l=>l.split('=')[0]+'='+(l.length>60?'<set>':''));
console.log(env.join('\n'));
console.log('--- workbuddy-guide dist:', fs.existsSync('D:/hermes/projects/workbuddy-guide/docs/.vitepress/dist'));
console.log('--- book-explore extract:', fs.existsSync('D:/hermes/downloads/book-explore'));
