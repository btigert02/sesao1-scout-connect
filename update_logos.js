const fs = require('fs');

const filepath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/src/app/page.js';
let content = fs.readFileSync(filepath, 'utf8');

content = content.replace(/LOGOดำ\.png/g, 'logo_black.png');
content = content.replace(/Logoแดง\.png/g, 'logo_red.png');

fs.writeFileSync(filepath, content, 'utf8');
console.log('Successfully replaced logo filenames in page.js');
