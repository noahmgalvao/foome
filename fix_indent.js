const fs = require('fs');
const lines = fs.readFileSync('App_numbered.tsx', 'utf8').split('\n');
const fixed = lines.map(line => {
  const match = line.match(/^ {0,6}\d+\t(.*)$/);
  return match ? match[1] : line;
});
fs.writeFileSync('App.tsx', fixed.join('\n'));
