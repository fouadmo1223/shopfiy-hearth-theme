// Usage: npm run design -- d2     (copies src/designs/index.d2.json to templates/index.json)
const fs = require('fs');
const d = process.argv[2];
const src = `src/designs/index.${d}.json`;
if (!d || !fs.existsSync(src)) { console.error('Usage: npm run design -- d1|d2|d3|d4|d5 (available: ' + fs.readdirSync('src/designs').join(', ') + ')'); process.exit(1); }
fs.copyFileSync(src, 'templates/index.json');
console.log('templates/index.json is now design ' + d + '. Also set Theme settings > Design to the same one.');
