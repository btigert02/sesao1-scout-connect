"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { getTeacherRegistrations, saveTeacherRegistrations, getSchools } from '@/lib/dbMock';

function TeacherRegistrationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolId = searchParams.get('school');
  
  const [schools, setSchools] = useState([]);
  const [schoolName, setSchoolName] = useState('กำลังโหลด...');
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    idCard: '',
    birthDate: '',
    address: '',
    position: '',
    scoutQualifications: 'B.T.C.'
  });

  useEffect(() => {
    const loadedSchools = getSchools();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchools(loadedSchools);
    if (schoolId) {
      const found = loadedSchools.find(s => s.id === schoolId);
      if (found) {
        setSchoolName(found.name);
      } else {
        setSchoolName('ไม่พบโรงเรียนในระบบ');
      }
    } else {
      setSchoolName('กรุณาระบุโรงเรียน');
    }
  }, [schoolId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const current = getTeacherRegistrations();
    const newRegistration = {
      ...formData,
      id: `tr-${Date.now()}`,
      schoolId: schoolId || 'unknown'
    };
    saveTeacherRegistrations([...current, newRegistration]);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900">ลงทะเบียนสำเร็จ!</h2>
          <p className="text-slate-600 text-sm">
            ข้อมูลของคุณถูกส่งไปยัง {schoolName} เรียบร้อยแล้ว 
            ผู้ดูแลระบบของโรงเรียนจะนำข้อมูลของคุณไปจัดทำ สลช.2 ต่อไป
          </p>
          <button 
            onClick={() => window.close()} 
            className="w-full mt-6 bg-slate-900 hover:bg-slate-800 text-yellow-400 font-bold py-3 rounded-xl transition-colors"
          >
            ปิดหน้านี้
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-blue-700 text-white p-8 rounded-t-2xl shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
            <User size={120} />
          </div>
          <h1 className="text-3xl font-black text-yellow-400 relative z-10">แบบฟอร์มลงทะเบียนครูผู้สอน/ผู้บังคับบัญชา</h1>
          <p className="text-blue-100 mt-2 relative z-10">เพื่อจัดทำแบบฟอร์ม สลช.2 สังกัด: {schoolName}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-b-2xl shadow-lg border border-t-0 border-slate-200 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">ชื่อ-นามสกุล (พร้อมคำนำหน้า)</label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="นาย/นาง/นางสาว..."
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">เลขประจำตัวประชาชน 13 หลัก</label>
              <input 
                type="text" 
                required
                pattern="\d{13}"
                value={formData.idCard}
                onChange={e => setFormData({...formData, idCard: e.target.value})}
                placeholder="1234567890123"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">วัน/เดือน/ปีเกิด</label>
              <input 
                type="date" 
                required
                value={formData.birthDate}
                onChange={e => setFormData({...formData, birthDate: e.target.value})}
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">วุฒิทางลูกเสือสูงสุด</label>
              <select 
                value={formData.scoutQualifications}
                onChange={e => setFormData({...formData, scoutQualifications: e.target.value})}
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              >
                <option value="B.T.C.">B.T.C.</option>
                <option value="W.B.">W.B.</option>
                <option value="A.L.T.">A.L.T.</option>
                <option value="L.T.">L.T.</option>
                <option value="ไม่มีวุฒิ">ไม่มีวุฒิ</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-2">ตำแหน่งลูกเสือที่ต้องการขอแต่งตั้ง</label>
              <input 
                type="text" 
                required
                value={formData.position}
                onChange={e => setFormData({...formData, position: e.target.value})}
                placeholder="เช่น ผู้กำกับกองลูกเสือสำรอง กองที่ 1"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-2">ที่อยู่ปัจจุบัน (สำหรับติดต่อ)</label>
              <textarea 
                required
                rows={3}
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
                placeholder="บ้านเลขที่ หมู่ ซอย ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none resize-none"
              ></textarea>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500 max-w-xs">
              ข้อมูลของคุณจะถูกใช้สำหรับจัดทำเอกสารราชการ สลช.2 เท่านั้น
            </p>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all">
              <ShieldCheck size={20} />
              <span>ส่งข้อมูลลงทะเบียน</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeacherRegistrationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center font-bold text-slate-500">กำลังโหลด...</div>}>
      <TeacherRegistrationContent />
    </Suspense>
  );
}
