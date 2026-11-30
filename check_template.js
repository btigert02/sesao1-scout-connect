const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();
const regex = /<w:p(?:\s[^>]+)?>.*?body_text.*?<\/w:p>/g;
const matches = xml.match(regex);

if (matches) {
    console.log("Found body_text paragraphs:");
    matches.forEach(m => console.log(m));
} else {
    console.log("No body_text found in a w:p");
}
