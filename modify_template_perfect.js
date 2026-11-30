const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

const index = xml.indexOf('body_text');
if (index !== -1) {
    const startP = xml.lastIndexOf('<w:p ', index);
    const endP = xml.indexOf('</w:p>', index) + 6;
    
    if (startP !== -1 && endP !== -1) {
        let p1 = xml.substring(startP, endP);
        
        let p2 = p1.replace(/body_text/g, 'commanders_list');
        p2 = p2.replace(/<w:ind [^>]*\/>/g, ''); 
        p2 = p2.replace(/<w:jc w:val="[^"]+"\/>/g, '<w:jc w:val="left"/>'); 
        
        xml = xml.substring(0, startP) + p1 + p2 + xml.substring(endP);
        zip.file("word/document.xml", xml);
        
        const buf = zip.generate({ type: 'nodebuffer' });
        fs.writeFileSync(docxPath, buf);
        console.log("Template updated perfectly!");
    } else {
        console.log("Found body_text but couldn't find enclosing <w:p>");
    }
} else {
    console.log("body_text not found in xml");
}
