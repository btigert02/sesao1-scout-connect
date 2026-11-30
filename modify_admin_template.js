const fs = require('fs');
const PizZip = require('pizzip');

const docxPath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/public/templates/template_generalschooladmin.docx';
const content = fs.readFileSync(docxPath, 'binary');
const zip = new PizZip(content);

let xml = zip.file("word/document.xml").asText();

// Regex to find all paragraphs containing เนื้อหา
const regex = /<w:p(?: [^>]+)?>(?:(?!<w:p(?: [^>]+)?>).)*?เนื้อหา(?:(?!<\/w:p>).)*?<\/w:p>/g;

const insertion = `
<w:p>
  <w:pPr>
    <w:jc w:val="left"/>
    <w:rPr>
      <w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK"/>
      <w:sz w:val="32"/><w:szCs w:val="32"/>
    </w:rPr>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK"/>
      <w:sz w:val="32"/><w:szCs w:val="32"/>
    </w:rPr>
    <w:t>{รายชื่อผู้บังคับบัญชา}</w:t>
  </w:r>
</w:p>
`.replace(/\n\s*/g, '');

let modifiedXml = xml.replace(regex, (match) => {
    return match + insertion;
});

zip.file("word/document.xml", modifiedXml);

const buf = zip.generate({ type: 'nodebuffer' });
fs.writeFileSync(docxPath, buf);
console.log("Template updated! Injected {รายชื่อผู้บังคับบัญชา} after every {เนื้อหา}.");
