const fs = require('fs');
const F = 'app/data/diary.ts';
let c = fs.readFileSync(F, 'utf8');
const nl = c.includes('\r\n') ? '\r\n' : '\n';
const marker = '        ],' + nl + '      },' + nl + '    day: "斗篷 T-53",';
if (!c.includes(marker)) throw new Error('marker not found');
c = c.replace(marker, '        ],' + nl + '      },' + nl + '      {' + nl + '    day: "斗篷 T-53",');
fs.writeFileSync(F, c, 'utf8');
console.log('restored missing object opener before 斗篷 T-53');
