const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');

const zip = new PizZip(content);
let xml = zip.file("word/document.xml").asText();

// Replace all font size tags to 32 (which is 16pt)
xml = xml.replace(/<w:sz w:val="\d+"\/>/g, '<w:sz w:val="32"/>');
xml = xml.replace(/<w:szCs w:val="\d+"\/>/g, '<w:szCs w:val="32"/>');

zip.file("word/document.xml", xml);

const buf = zip.generate({ type: 'nodebuffer' });
fs.writeFileSync(docxPath, buf);

console.log('Fixed font size in template_general.docx to 16pt');
