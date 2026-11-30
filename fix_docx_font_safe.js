const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_general.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

// Function to force 16pt (32 half-points) in any XML safely
const forceFontSize = (xml) => {
    // Safely replace existing font size tags ONLY
    xml = xml.replace(/<w:sz\s+w:val="[^"]+"\s*\/>/g, '<w:sz w:val="32"/>');
    xml = xml.replace(/<w:szCs\s+w:val="[^"]+"\s*\/>/g, '<w:szCs w:val="32"/>');
    
    // Some tags might not have spaces
    xml = xml.replace(/<w:sz w:val="[^"]+"\/>/g, '<w:sz w:val="32"/>');
    xml = xml.replace(/<w:szCs w:val="[^"]+"\/>/g, '<w:szCs w:val="32"/>');

    // Also force TH SarabunPSK
    xml = xml.replace(/w:ascii="[^"]+"/g, 'w:ascii="TH SarabunPSK"');
    xml = xml.replace(/w:hAnsi="[^"]+"/g, 'w:hAnsi="TH SarabunPSK"');
    xml = xml.replace(/w:cs="[^"]+"/g, 'w:cs="TH SarabunPSK"');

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

console.log('Fixed font size in template_general.docx document.xml and styles.xml to 16pt (TH SarabunPSK)');
