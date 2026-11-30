const fs = require('fs');

const filepath = '/Users/thanaetchaisuwan/.gemini/antigravity/scratch/sesao1-scout-connect/src/app/page.js';
let content = fs.readFileSync(filepath, 'utf8');

// 1. Add imports at the top
if (!content.includes("import PizZip from 'pizzip'")) {
  content = content.replace(
    "import { Download, Upload, CheckCircle2, ChevronRight, Save, Settings, ShieldAlert, ArrowRight, Loader2, Check, FileText, CheckCircle, FilePlus, Copy, Search, RefreshCw, Trash2, Users } from 'lucide-react';",
    "import { Download, Upload, CheckCircle2, ChevronRight, Save, Settings, ShieldAlert, ArrowRight, Loader2, Check, FileText, CheckCircle, FilePlus, Copy, Search, RefreshCw, Trash2, Users, FileType } from 'lucide-react';\nimport PizZip from 'pizzip';\nimport Docxtemplater from 'docxtemplater';\nimport { saveAs } from 'file-saver';"
  );
}

// 2. Add new fields to schoolProfileInputs
content = content.replace(
  "responsibleEmail: ''\n  });",
  `responsibleEmail: '',\n    docNumber: '',\n    docDate: '',\n    docSubject: 'ขอส่งคำร้องขอตั้งกลุ่ม/กอง และแต่งตั้งผู้บังคับบัญชา',\n    docHead: 'ผู้อำนวยการลูกเสือเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1',\n    docAttachment: '1. สลช.1 และ สลช.2\\n2. สำเนาใบวุฒิบัตร',\n    docBody: 'ตามที่โรงเรียนมีความประสงค์จะขออนุมัติตั้งกลุ่ม/กองลูกเสือ และแต่งตั้งผู้บังคับบัญชาลูกเสือ ทางโรงเรียนจึงได้จัดทำเอกสาร สลช.1 และ สลช.2 พร้อมเอกสารที่เกี่ยวข้องมาพร้อมนี้',\n    docOffice: '',\n    docAddress: ''\n  });`
);

// 3. Add UI fields to the Settings Modal
const settingsFormSection = `                      {/* Form section 3: ข้อมูลหนังสือนำส่ง */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md flex items-center gap-2">
                          <FileText size={18} className="text-amber-500" /> ข้อมูลสำหรับหนังสือนำส่งราชการ
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ส่วนราชการ (office)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docOffice || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docOffice: e.target.value }))}
                              placeholder="เช่น โรงเรียนสวนกุหลาบวิทยาลัย"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ที่อยู่ส่วนราชการ (address)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docAddress || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docAddress: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ที่ (number)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docNumber || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docNumber: e.target.value }))}
                              placeholder="เช่น ศธ 04001/"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">วันที่ (date)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docDate || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docDate: e.target.value }))}
                              placeholder="เช่น 1 กรกฎาคม 2567"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">เรื่อง (subject)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docSubject || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docSubject: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">เรียน (head)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docHead || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docHead: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">สิ่งที่ส่งมาด้วย (attachment)</label>
                            <textarea
                              rows={2}
                              value={schoolProfileInputs.docAttachment || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docAttachment: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ข้อความเนื้อหา (body_text)</label>
                            <textarea
                              rows={3}
                              value={schoolProfileInputs.docBody || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docBody: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Form section 4: Teacher Registration QR */}`;
content = content.replace('{/* Form section 3: Teacher Registration QR */}', settingsFormSection);

// 4. Add the button to download word doc next to the PDF one
// Search for: "ดาวน์โหลดชุดเอกสาร สลช.1 และ สลช.2 (.pdf)"
const wordButton = `                              <button 
                                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                onClick={generateWordDocument}
                              >
                                <FileType size={20} />
                                <span>ดาวน์โหลดหนังสือนำส่ง (.docx)</span>
                              </button>
                            </div>
                            <div className="py-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4 w-full">`;

content = content.replace(
  `<span>{isGeneratingGroupPDF ? 'กำลังสร้างเอกสาร PDF โปรดรอสักครู่...' : 'ดาวน์โหลดชุดเอกสาร สลช.1 และ สลช.2 (.pdf)'}</span>
                              </button>`,
  `<span>{isGeneratingGroupPDF ? 'กำลังสร้างเอกสาร PDF โปรดรอสักครู่...' : 'ดาวน์โหลดชุดเอกสาร สลช.1 และ สลช.2 (.pdf)'}</span>
                              </button>
                              
                              <button 
                                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                onClick={generateWordDocument}
                              >
                                <FileType size={20} />
                                <span>ดาวน์โหลดหนังสือนำส่ง (.docx)</span>
                              </button>`
);

// We need to also wrap those two buttons in a row container so they sit next to each other
content = content.replace(
  /<button \n                                className="bg-slate-900 hover:bg-slate-800(.*?)<\/button>\s*<button \n                                className="bg-blue-600 hover:bg-blue-700(.*?)<\/button>/gs,
  `<div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">\n<button \n                                className="bg-slate-900 hover:bg-slate-800$1</button>\n<button \n                                className="bg-blue-600 hover:bg-blue-700$2</button>\n</div>`
);

// 5. Add the `generateWordDocument` function just before `generateGroupSetupPDF`
const generateWordFn = `  const generateWordDocument = async () => {
    try {
      const response = await fetch('/templates/template_general.docx');
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.render({
        office: schoolProfileInputs.docOffice || schoolProfileInputs.troopName || '',
        number: schoolProfileInputs.docNumber || '',
        date: schoolProfileInputs.docDate || '',
        subject: schoolProfileInputs.docSubject || '',
        head: schoolProfileInputs.docHead || '',
        body_text: schoolProfileInputs.docBody || '',
        address: schoolProfileInputs.docAddress || schoolProfileInputs.address || '',
        attachment: schoolProfileInputs.docAttachment || '',
        'ชื่อผอ.โรงเรียน': schoolProfileInputs.directorName || '',
        'ชื่อโรงเรียน': schoolProfileInputs.troopName || ''
      });

      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

      saveAs(out, 'หนังสือนำส่ง_' + (user?.schoolId || '') + '.docx');
      alert('ดาวน์โหลดไฟล์ Word สำเร็จ!');
    } catch (error) {
      console.error('Error generating Word doc:', error);
      alert('เกิดข้อผิดพลาดในการสร้างไฟล์ Word โปรดตรวจสอบว่ามีไฟล์แม่แบบ (template_general.docx) อยู่ในระบบ');
    }
  };

  const generateGroupSetupPDF = async () => {`;

content = content.replace("  const generateGroupSetupPDF = async () => {", generateWordFn);

fs.writeFileSync(filepath, content, 'utf8');
console.log('Successfully applied updates to page.js for Word Document Generation');
