const fs = require('fs');
const p = __dirname + '/_t85_lint2.json';
const buf = fs.readFileSync(p);
let txt;
if (buf.length > 1 && buf[0] === 0xEF && buf[1] === 0xBB) txt = buf.toString('utf8').slice(1);
else if (/^\s*[\{\[]/.test(buf.toString('utf8').slice(0, 20))) txt = buf.toString('utf8');
else txt = buf.toString('utf16le');
const start = txt.indexOf('[{');
const r = JSON.parse(txt.slice(start));
let e = 0, w = 0;
const rows = [];
for (const x of r) {
  e += x.errorCount; w += x.warningCount;
  if (x.errorCount) rows.push([x.errorCount, x.warningCount, x.filePath.replace(/.*ai-learn-hub./, '')]);
}
rows.sort((a, b) => b[0] - a[0]);
fs.writeFileSync(__dirname + '/_t85_lint_summary.txt', ['files ' + r.length + ' errors ' + e + ' warnings ' + w].concat(rows.map(x => x.join(' | '))).join('\n'), 'utf8');
