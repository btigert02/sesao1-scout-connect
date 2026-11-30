const fs = require('fs');

const filepath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/src/app/page.js';
let content = fs.readFileSync(filepath, 'utf8');

// 1. Change initial state of docBody
content = content.replace(
  "docBody: 'ตามที่โรงเรียนมีความประสงค์จะขออนุมัติตั้งกลุ่ม/กองลูกเสือ และแต่งตั้งผู้บังคับบัญชาลูกเสือ ทางโรงเรียนจึงได้จัดทำเอกสาร สลช.1 และ สลช.2 พร้อมเอกสารที่เกี่ยวข้องมาพร้อมนี้',",
  "docBody: '',"
);

// 2. Add getDynamicBodyText function right before generateWordDocument
const dynamicBodyFn = `  const getDynamicBodyText = () => {
    const countSchoolDir = groupSetupData.commanders.filter(c => c.positionLevel === 'ผู้อำนวยการลูกเสือโรงเรียน').length;
    const countDeputySchoolDir = groupSetupData.commanders.filter(c => c.positionLevel === 'รองผู้อำนวยการลูกเสือโรงเรียน').length;
    const countGroup = groupSetupData.commanders.filter(c => c.positionLevel?.includes('ผู้กำกับกลุ่ม') && !c.positionLevel?.includes('รอง')).length;
    const countDeputyGroup = groupSetupData.commanders.filter(c => c.positionLevel?.includes('รองผู้กำกับกลุ่ม')).length;
    const countUnit = groupSetupData.commanders.filter(c => c.positionLevel?.includes('ผู้กำกับกอง') && !c.positionLevel?.includes('รอง')).length;
    const countDeputyUnit = groupSetupData.commanders.filter(c => c.positionLevel?.includes('รองผู้กำกับกอง')).length;
    
    const parts = [];
    if (countSchoolDir > 0) parts.push(\`ผู้อำนวยการลูกเสือโรงเรียน จำนวน \${countSchoolDir} คน\`);
    if (countDeputySchoolDir > 0) parts.push(\`รองผู้อำนวยการลูกเสือโรงเรียน จำนวน \${countDeputySchoolDir} คน\`);
    if (countGroup > 0) parts.push(\`ผู้กำกับกลุ่มลูกเสือ จำนวน \${countGroup} คน\`);
    if (countDeputyGroup > 0) parts.push(\`รองผู้กำกับกลุ่มลูกเสือ จำนวน \${countDeputyGroup} คน\`);
    if (countUnit > 0) parts.push(\`ผู้กำกับกองลูกเสือ จำนวน \${countUnit} คน\`);
    if (countDeputyUnit > 0) parts.push(\`รองผู้กำกับกองลูกเสือ จำนวน \${countDeputyUnit} คน\`);
    
    let composedString = "";
    if (parts.length > 0) {
      if (parts.length === 1) {
        composedString = parts[0];
      } else {
        const lastPart = parts.pop();
        composedString = parts.join(' ') + ' และ' + lastPart;
      }
    }
    
    const schoolName = user?.schoolName ? user.schoolName.replace(/^โรงเรียน/, '') : '.......';
    return \`โรงเรียน\${schoolName} มีความประสงค์ขออนุมัติ ขอตั้งกลุ่มลูกเสือ จำนวน \${groupSetupData.requestGroup ? (groupSetupData.groups?.length || 1) : 0} กลุ่ม กองลูกเสือ จำนวน \${groupSetupData.units?.length || 0} กอง และแต่งตั้งผู้บังคับบัญชาลูกเสือ จำนวน \${groupSetupData.commanders?.length || 0} คน \${composedString ? \`ประกอบด้วย \${composedString}\` : ''} เพื่อให้การดำเนินงานกิจการลูกเสือเป็นไปอย่างถูกต้องตามระเบียบ ดังนี้\`;
  };

  const generateWordDocument = async () => {`;

content = content.replace("  const generateWordDocument = async () => {", dynamicBodyFn);

// 3. Update the word document generator to use getDynamicBodyText()
content = content.replace(
  "body_text: schoolProfileInputs.docBody || '',",
  "body_text: schoolProfileInputs.docBody || getDynamicBodyText(),"
);

// 4. Update the Settings modal textarea value
content = content.replace(
  "value={schoolProfileInputs.docBody || ''}",
  "value={schoolProfileInputs.docBody || getDynamicBodyText()}"
);

// 5. Replace the inline IIFE logic for the UI with just getDynamicBodyText()
const inlineLogicRegex = /const countSchoolDir = groupSetupData\.commanders\.filter[\s\S]*?const schoolName = user\?\.schoolName \? user\.schoolName\.replace\(\/\^โรงเรียน\/, ''\) : '\.\.\.\.\.\.\.';/g;
content = content.replace(inlineLogicRegex, "const dynamicText = getDynamicBodyText();");

// Replace the return inside that IIFE
content = content.replace(
  /return \(\s*<div className="mb-4 text-\[13px\] text-slate-700 leading-relaxed p-4 bg-white rounded-lg border border-blue-200 shadow-sm text-center">\s*โรงเรียน\{schoolName\} มีความประสงค์ขออนุมัติ ขอตั้งกลุ่มลูกเสือ จำนวน \{groupSetupData\.requestGroup \? \(groupSetupData\.groups\.length \|\| 1\) : 0\} กลุ่ม กองลูกเสือ จำนวน \{groupSetupData\.units\.length\} กอง และแต่งตั้งผู้บังคับบัญชาลูกเสือ จำนวน \{groupSetupData\.commanders\.length\} คน \{composedString \? `ประกอบด้วย \$\{composedString\}` : ''\} เพื่อให้การดำเนินงานกิจการลูกเสือเป็นไปอย่างถูกต้องตามระเบียบ ดังนี้\s*<\/div>\s*\);/g,
  `return (
                                      <div className="mb-4 text-[13px] text-slate-700 leading-relaxed p-4 bg-white rounded-lg border border-blue-200 shadow-sm text-center">
                                        {dynamicText}
                                      </div>
                                    );`
);

fs.writeFileSync(filepath, content, 'utf8');
console.log('Successfully updated body_text dynamic logic');
