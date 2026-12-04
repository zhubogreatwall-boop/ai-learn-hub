const fs=require('fs');
const env=fs.readFileSync('D:/hermes/.env','utf8').split('\n').filter(l=>l.includes('FEISHU_HOOK_SEN')||l.includes('FEISHU_GROUP_POLICY')||l.includes('FEISHU_ALLOW_ALL'));
for(const l of env){const i=l.indexOf('=');console.log(l.slice(0,i)+' -> len:'+(l.length-i-1)+' preview:'+l.slice(i+1,i+4));}
