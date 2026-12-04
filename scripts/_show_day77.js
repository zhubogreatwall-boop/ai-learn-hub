const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const HERMES = 'D:/hermes';
const p = path.join(__dirname, '_probe_day77_out.json');
const out = JSON.parse(fs.readFileSync(p, 'utf8'));
console.log(JSON.stringify(out, null, 1));
