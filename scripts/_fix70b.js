const fs = require('fs');
const p = 'D:/ProgramData/boboblog/ai-learn-hub/scripts/_day70.json';
const lines = fs.readFileSync(p, 'utf8').split('\n');
console.log('LINES=' + lines.length);
const L = lines[38] || '';
console.log('LINE39 len=' + L.length);
console.log('LINE39 tail: ' + JSON.stringify(L.slice(-60)));
console.log('LINE39 codes near 250: ' + Array.from(L.slice(240, 270)).map(c => c.charCodeAt(0).toString(16)).join(','));
console.log('LINE39 escaped count of backslash-quote: ' + (L.match(/\\"/g) || []).length);
