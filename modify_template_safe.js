const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

const regex = /<w:p(?:\s[^>]+)?>(?:(?!<w:p(?:\s[^>]+)?>)[\s\S])*?body_text(?:(?!<\/w:p>)[\s\S])*?<\/w:p>/;
const match = xml.match(regex);

if (match) {
    let p1 = match[0];
    let p2 = p1.replace('{body_text}', '{commanders_list}');
    p2 = p2.replace(/<w:ind [^>]*\/>/g, ''); 
    p2 = p2.replace(/<w:jc w:val="[^"]+"\/>/g, '<w:jc w:val="left"/>'); 
    
    xml = xml.replace(p1, p1 + p2);
    zip.file("word/document.xml", xml);
    
    const buf = zip.generate({ type: 'nodebuffer' });
    fs.writeFileSync(docxPath, buf);
    console.log("Template updated safely!");
} else {
    console.log("Failed to find body_text in template");
}
