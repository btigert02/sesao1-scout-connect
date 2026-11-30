const fs = require('fs');

const filepath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/src/app/page.js';
let content = fs.readFileSync(filepath, 'utf8');

// 1. Add 'ชนิด' select box
content = content.replace(
  '<div className="grid grid-cols-2 gap-2">\n                                         <div className={(cmd.positionCategory === \'1\') ? "col-span-2" : ""}>',
  `<div className="grid grid-cols-2 gap-2">
                                         <div>
                                           <label className="text-[10px] font-bold text-slate-500 uppercase">ชนิด</label>
                                           <select 
                                             value={cmd.positionType || 'ลูกเสือ'}
                                             onChange={(e) => {
                                               const newCmds = [...groupSetupData.commanders];
                                               newCmds[idx].positionType = e.target.value;
                                               const cat = newCmds[idx].positionCategory || '3';
                                               const type = e.target.value;
                                               const levelTemplate = newCmds[idx].positionLevel || (cat === '1' ? 'ผู้อำนวยการลูกเสือโรงเรียน' : cat === '2' ? 'ผู้กำกับกลุ่มลูกเสือ' : 'ผู้กำกับกองลูกเสือ');
                                               const level = levelTemplate.replace('ลูกเสือ', type);
                                               
                                               if (cat === '1') newCmds[idx].position = level;
                                               if (cat === '2') newCmds[idx].position = \`\${level} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;
                                               if (cat === '3') newCmds[idx].position = \`\${level}\${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ \${newCmds[idx].positionTroop || '1'} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;
                                               
                                               setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                             }}
                                             className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold truncate"
                                           >
                                             <option value="ลูกเสือ">ลูกเสือ</option>
                                             <option value="เนตรนารี">เนตรนารี</option>
                                           </select>
                                         </div>

                                         <div className={(cmd.positionCategory === '1') ? "col-span-2" : ""}>`
);

// 2. Update positionLevel onChange
content = content.replace(
  /newCmds\[idx\]\.positionLevel = e\.target\.value;\s*const cat = newCmds\[idx\]\.positionCategory \|\| '3';\s*if \(cat === '1'\) newCmds\[idx\]\.position = newCmds\[idx\]\.positionLevel;\s*if \(cat === '2'\) newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\} กลุ่มที่ \$\{newCmds\[idx\]\.positionGroup \|\| '1'\}`;\s*if \(cat === '3'\) newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\}\$\{newCmds\[idx\]\.positionScoutType \? newCmds\[idx\]\.positionScoutType\.replace\('ลูกเสือ', ''\) : 'สามัญรุ่นใหญ่'\} กองที่ \$\{newCmds\[idx\]\.positionTroop \|\| '1'\} กลุ่มที่ \$\{newCmds\[idx\]\.positionGroup \|\| '1'\}`;/,
  `newCmds[idx].positionLevel = e.target.value;
                                               const cat = newCmds[idx].positionCategory || '3';
                                               const type = newCmds[idx].positionType || 'ลูกเสือ';
                                               const level = e.target.value.replace('ลูกเสือ', type);

                                               if (cat === '1') newCmds[idx].position = level;
                                               if (cat === '2') newCmds[idx].position = \`\${level} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;
                                               if (cat === '3') newCmds[idx].position = \`\${level}\${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ \${newCmds[idx].positionTroop || '1'} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;`
);

// 3. Update positionScoutType onChange
content = content.replace(
  /newCmds\[idx\]\.positionScoutType = e\.target\.value;\s*newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\}\$\{e\.target\.value\.replace\('ลูกเสือ', ''\)\} กองที่ \$\{newCmds\[idx\]\.positionTroop \|\| '1'\} กลุ่มที่ \$\{newCmds\[idx\]\.positionGroup \|\| '1'\}`;/,
  `newCmds[idx].positionScoutType = e.target.value;
                                                 const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || 'ผู้กำกับกองลูกเสือ';
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 newCmds[idx].position = \`\${level}\${e.target.value.replace('ลูกเสือ', '')} กองที่ \${newCmds[idx].positionTroop || '1'} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;`
);

// 4. Update positionGroup onChange
content = content.replace(
  /const cat = newCmds\[idx\]\.positionCategory \|\| '3';\s*if \(cat === '2'\) \{\s*newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\} กลุ่มที่ \$\{e\.target\.value \|\| '1'\}`;\s*\} else \{\s*newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\}\$\{newCmds\[idx\]\.positionScoutType \? newCmds\[idx\]\.positionScoutType\.replace\('ลูกเสือ', ''\) : 'สามัญรุ่นใหญ่'\} กองที่ \$\{newCmds\[idx\]\.positionTroop \|\| '1'\} กลุ่มที่ \$\{e\.target\.value \|\| '1'\}`;\s*\}/,
  `const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || (cat === '2' ? 'ผู้กำกับกลุ่มลูกเสือ' : 'ผู้กำกับกองลูกเสือ');
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 if (cat === '2') {
                                                   newCmds[idx].position = \`\${level} กลุ่มที่ \${e.target.value || '1'}\`;
                                                 } else {
                                                   newCmds[idx].position = \`\${level}\${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ \${newCmds[idx].positionTroop || '1'} กลุ่มที่ \${e.target.value || '1'}\`;
                                                 }`
);

// 5. Update positionTroop onChange
content = content.replace(
  /newCmds\[idx\]\.positionTroop = e\.target\.value;\s*newCmds\[idx\]\.position = `\$\{newCmds\[idx\]\.positionLevel\}\$\{newCmds\[idx\]\.positionScoutType \? newCmds\[idx\]\.positionScoutType\.replace\('ลูกเสือ', ''\) : 'สามัญรุ่นใหญ่'\} กองที่ \$\{e\.target\.value \|\| '1'\} กลุ่มที่ \$\{newCmds\[idx\]\.positionGroup \|\| '1'\}`;/,
  `newCmds[idx].positionTroop = e.target.value;
                                                 const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || 'ผู้กำกับกองลูกเสือ';
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 newCmds[idx].position = \`\${level}\${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ \${e.target.value || '1'} กลุ่มที่ \${newCmds[idx].positionGroup || '1'}\`;`
);

fs.writeFileSync(filepath, content, 'utf8');
console.log('Successfully updated position logic');
