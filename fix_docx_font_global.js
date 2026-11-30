const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

// Function to force 16pt (32 half-points) in any XML
const forceFontSize = (xml) => {
    // Replace existing font size tags
    xml = xml.replace(/<w:sz w:val="[^"]+"\s*\/>/g, '<w:sz w:val="32"/>');
    xml = xml.replace(/<w:szCs w:val="[^"]+"\s*\/>/g, '<w:szCs w:val="32"/>');
    
    // Also handle tags with spaces or different orders just in case
    xml = xml.replace(/w:val="2[0-9]"/g, 'w:val="32"');
    xml = xml.replace(/w:val="1[0-9]"/g, 'w:val="32"');
    
    // Actually, just target w:sz and w:szCs directly:
    xml = xml.replace(/<w:sz\s+w:val="[^"]+"\s*\/>/g, '<w:sz w:val="32"/>');
    xml = xml.replace(/<w:szCs\s+w:val="[^"]+"\s*\/>/g, '<w:szCs w:val="32"/>');
    
    // Add w:sz and w:szCs to every rPr that doesn't have them
    // This is safer:
    // xml = xml.replace(/<w:rPr>(?!.*?<w:sz )/g, '<w:rPr><w:sz w:val="32"/><w:szCs w:val="32"/>'); 
    return xml;
};

if (zip.files["word/document.xml"]) {
    let xml = zip.file("word/document.xml").asText();
    xml = forceFontSize(xml);
    zip.file("word/document.xml", xml);
}

if (zip.files["word/styles.xml"]) {
    let xml = zip.file("word/styles.xml").asText();
    xml = forceFontSize(xml);
    zip.file("word/styles.xml", xml);
}

const buf = zip.generate({ type: 'nodebuffer' });
fs.writeFileSync(docxPath, buf);

console.log('Fixed font size in template_general.docx document.xml and styles.xml to 16pt');
