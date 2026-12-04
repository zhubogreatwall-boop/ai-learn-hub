const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_day70.json';
const raw = fs.readFileSync(p);
let s = fs.readFileSync(p, 'utf8');
if (!s.includes('大帽') && !s.includes('今天最重要')) {
  s = new TextDecoder('gbk').decode(raw);
  console.log('decoded as GBK');
} else {
  console.log('utf8 fine');
}
console.log('has 大帽:', s.includes('大帽'), ' has 今天:', s.includes('今天'));
const lines = s.split('\n');
console.log('line39 has unescaped quote:', /"\*\*今天/.test(lines[38]));
console.log('L39 head:', JSON.stringify(lines[38].slice(0, 30)));
try { JSON.parse(s); console.log('PARSE OK'); } catch (e) { console.log('PARSE FAIL ' + e.message); }
fs.writeFileSync(p, s, 'utf8');
