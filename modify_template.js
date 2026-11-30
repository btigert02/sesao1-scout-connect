const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

// The body_text paragraph
const regex = /<w:p(?: [^>]+)?>.*?\{body_text\}.*?<\/w:p>/g;
const match = xml.match(regex);

if (match) {
    let p1 = match[0];
    
    // Create p2 for commanders_list
    // We want it left aligned, with a tab stop or indentation. 
    // Just left align is enough, we will pass "\t1. Name..." from JS
    let p2 = p1.replace('{body_text}', '{commanders_list}');
    // Remove firstLine indent and set jc to left
    p2 = p2.replace(/<w:ind [^>]*\/>/g, ''); // remove ind
    p2 = p2.replace(/<w:jc w:val="[^"]+"\/>/g, '<w:jc w:val="left"/>'); // change justification to left
    
    xml = xml.replace(p1, p1 + p2);
    zip.file("word/document.xml", xml);
    
    const buf = zip.generate({ type: 'nodebuffer' });
    fs.writeFileSync(docxPath, buf);
    console.log("Template updated successfully!");
} else {
    console.log("Failed to find body_text in template");
}
