const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_day70.json';
let s = fs.readFileSync(p, 'utf8');
// 去掉所有行首/行尾空白中的裸控制字符（\u0000-\u001f，保留换行制表由 JSON 结构自带）
s = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
try {
  const o = JSON.parse(s);
  fs.writeFileSync(p, JSON.stringify(o, null, 2), 'utf8');
  console.log('FIXED ok, sections=' + o.sections.length);
} catch (e) {
  console.log('STILL BAD: ' + e.message);
  const m = /position (\d+)/.exec(e.message);
  if (m) console.log(JSON.stringify(s.slice(+m[1] - 80, +m[1] + 80)));
}
