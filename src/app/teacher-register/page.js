"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getSchools, getTeachers, saveTeachers } from '@/lib/dbMock';
import { ShieldCheck, User, MapPin, Calendar, Award, Phone, CheckCircle2, ChevronRight, Hash } from 'lucide-react';
import Link from 'next/link';

function TeacherRegisterForm() {
  const searchParams = useSearchParams();
  const schoolId = searchParams.get('schoolId') || '';
  
  const [schools, setSchools] = useState([]);
  const [schoolData, setSchoolData] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    citizenId: '',
    name: '',
    birthDate: '',
    address: '',
    phone: '',
    scoutQualification: 'ไม่มีคุณวุฒิ',
    certNo: '',
    certDate: ''
  });

  useEffect(() => {
    fetch('/api/schools')
      .then(res => res.json())
      .then(data => {
        const apiSchools = data.success && data.data ? data.data : [];
        const localSchools = getSchools();
        
        // Merge both to ensure we don't miss mock data if API is using a small fallback
        const mergedMap = new Map();
        localSchools.forEach(s => mergedMap.set(s.id, s));
        apiSchools.forEach(s => mergedMap.set(s.id, s));
        const loadedSchools = Array.from(mergedMap.values());
        
        setSchools(loadedSchools);
        if (schoolId) {
          const rawId = schoolId.replace('sch-', '').replace('smis-', '');
          const found = loadedSchools.find(s => s.id === schoolId || s.code === rawId || s.smis === rawId);
          if (found) setSchoolData(found);
        }
      })
      .catch(err => {
        console.error("Failed to fetch schools API", err);
        const fallback = getSchools();
        setSchools(fallback);
        if (schoolId) {
          const rawId = schoolId.replace('sch-', '').replace('smis-', '');
          const found = fallback.find(s => s.id === schoolId || s.code === rawId || s.smis === rawId);
          if (found) setSchoolData(found);
        }
      });
  }, [schoolId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const teachers = getTeachers();
    
    // Create new teacher profile
    const newTeacher = {
      id: `tch-${Date.now()}`,
      schoolId: schoolId || 'unknown',
      ...formData
    };
    
    teachers.push(newTeacher);
    saveTeachers(teachers);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">ลงทะเบียนสำเร็จ</h2>
          <p className="text-slate-600">
            ข้อมูลของคุณถูกบันทึกเข้าสู่ระบบของ <strong>{schoolData?.name || 'โรงเรียน'}</strong> เรียบร้อยแล้ว
          </p>
          <div className="pt-6 border-t border-slate-100">
            <p className="text-sm text-slate-500 mb-4">คุณสามารถปิดหน้านี้ได้เลย เจ้าหน้าที่โรงเรียนจะดึงข้อมูลของคุณไปใช้ในการจัดทำแบบฟอร์ม สลช. ต่อไป</p>
            <Link href="/" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-colors w-full">
              กลับสู่หน้าแรก
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <img src="/logo/sesao1.png" alt="SESAO1" className="w-12 h-12 object-contain" onError={(e) => { e.target.onerror = null; e.target.src = "https://upload.wikimedia.org/wikipedia/th/thumb/a/ab/Ministry_of_Education_of_Thailand_Emblem.png/200px-Ministry_of_Education_of_Thailand_Emblem.png" }} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">ลงทะเบียนผู้บังคับบัญชาลูกเสือ</h1>
          <p className="mt-2 text-lg text-slate-600">ระบบขอแต่งตั้งกลุ่มและกองลูกเสือ (สพม.กท 1)</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          
          {/* School Info Banner */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheck className="text-amber-400" size={24} />
              <h2 className="text-lg font-medium text-slate-200">สังกัดโรงเรียน</h2>
            </div>
            {schoolData ? (
              <div>
                <p className="text-2xl font-bold">{schoolData.name}</p>
                <p className="text-slate-400 text-sm mt-1">รหัส SMIS: {schoolData.code} • เขต{schoolData.district}</p>
              </div>
            ) : (
              <p className="text-amber-200">ไม่พบข้อมูลโรงเรียน โปรดติดต่อแอดมินโรงเรียนเพื่อรับลิงก์ใหม่</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            
            {/* Personal Info Section */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4 border-b pb-2">
                <User size={20} className="text-amber-500" /> ข้อมูลส่วนบุคคล
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">ชื่อ - นามสกุล (พร้อมคำนำหน้า)</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="เช่น นายสมชาย รักลูกเสือ" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1"><Hash size={16}/> เลขประจำตัวประชาชน</label>
                  <input required type="text" name="citizenId" value={formData.citizenId} onChange={handleChange} placeholder="13 หลัก" maxLength={13} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors font-mono" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1"><Calendar size={16}/> วัน/เดือน/ปี เกิด</label>
                  <input required type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors" />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1"><MapPin size={16}/> ที่อยู่ปัจจุบัน (สำหรับติดต่อ)</label>
                  <textarea required name="address" value={formData.address} onChange={handleChange} rows={3} placeholder="บ้านเลขที่ หมู่ ซอย ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors resize-none" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1"><Phone size={16}/> หมายเลขโทรศัพท์</label>
                  <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="08X-XXX-XXXX" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors" />
                </div>
              </div>
            </div>

            {/* Scout Qualification Section */}
            <div className="pt-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4 border-b pb-2">
                <Award size={20} className="text-amber-500" /> คุณวุฒิทางลูกเสือสูงสุด
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">ระดับคุณวุฒิ</label>
                  <select name="scoutQualification" value={formData.scoutQualification} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors">
                    <option value="ไม่มีคุณวุฒิ">ไม่มีคุณวุฒิ</option>
                    <option value="B.T.C. (ขั้นความรู้เบื้องต้น)">B.T.C. (ขั้นความรู้เบื้องต้น)</option>
                    <option value="วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)">วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)</option>
                    <option value="A.T.C. (ขั้นความรู้ชั้นสูง)">A.T.C. (ขั้นความรู้ชั้นสูง)</option>
                    <option value="วูดแบดจ์ 2 ท่อน">วูดแบดจ์ 2 ท่อน</option>
                    <option value="วูดแบดจ์ 3 ท่อน (A.L.T.)">วูดแบดจ์ 3 ท่อน (A.L.T.)</option>
                    <option value="วูดแบดจ์ 4 ท่อน (L.T.)">วูดแบดจ์ 4 ท่อน (L.T.)</option>
                  </select>
                </div>
                
                {formData.scoutQualification !== 'ไม่มีคุณวุฒิ' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">เลขที่วุฒิบัตร (ถ้ามี)</label>
                      <input type="text" name="certNo" value={formData.certNo} onChange={handleChange} placeholder="เช่น วบ. 2565-1082" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors" />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">วันที่ได้รับอนุมัติ (ถ้ามี)</label>
                      <input type="date" name="certDate" value={formData.certDate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors" />
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {/* Disclaimer & Submit */}
            <div className="pt-8">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
                <strong>หมายเหตุ:</strong> ข้อมูลนี้จะถูกเก็บไว้ใช้สำหรับการจัดทำแบบฟอร์มคำร้อง (สลช.1, สลช.2) และการขอแต่งตั้งผู้บังคับบัญชาลูกเสือของโรงเรียนเท่านั้น
              </div>
              
              <button 
                type="submit" 
                disabled={!schoolData}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                  schoolData 
                    ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg hover:shadow-xl hover:-translate-y-0.5' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                บันทึกข้อมูลและส่งให้โรงเรียน <ChevronRight size={20} />
              </button>
            </div>

          </form>
        </div>
        
        {/* Footer */}
        <div className="text-center mt-8 text-sm text-slate-500">
          <p>© 2026 SESAO 1 Scout Connect. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default function TeacherRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>}>
      <TeacherRegisterForm />
    </Suspense>
  );
}
