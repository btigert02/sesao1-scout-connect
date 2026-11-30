const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

// Remove the commanders_list paragraph
const regex = /<w:p(?:\s[^>]+)?>.*?\{commanders_list\}.*?<\/w:p>/g;
xml = xml.replace(regex, '');

zip.file("word/document.xml", xml);
const buf = zip.generate({ type: 'nodebuffer' });
fs.writeFileSync(docxPath, buf);
console.log("Template reverted successfully!");
