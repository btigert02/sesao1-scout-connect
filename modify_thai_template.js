const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

// Find the paragraph containing เนื้อหา
const index = xml.indexOf('เนื้อหา');
if (index !== -1) {
    const startP = xml.lastIndexOf('<w:p ', index);
    const endP = xml.indexOf('</w:p>', index) + 6;
    
    if (startP !== -1 && endP !== -1) {
        let p1 = xml.substring(startP, endP);
        
        let p2 = p1.replace(/เนื้อหา/g, 'รายชื่อผู้บังคับบัญชา');
        // Remove indents and set to left align to fix Thai distribute issue
        p2 = p2.replace(/<w:ind [^>]*\/>/g, ''); 
        p2 = p2.replace(/<w:jc w:val="[^"]+"\/>/g, '<w:jc w:val="left"/>'); 
        
        // Insert p2 after p1
        xml = xml.substring(0, startP) + p1 + p2 + xml.substring(endP);
        zip.file("word/document.xml", xml);
        
        const buf = zip.generate({ type: 'nodebuffer' });
        fs.writeFileSync(docxPath, buf);
        console.log("Template updated perfectly for Thai variables!");
    } else {
        console.log("Found เนื้อหา but couldn't find enclosing <w:p>");
    }
} else {
    console.log("เนื้อหา not found in xml");
}
