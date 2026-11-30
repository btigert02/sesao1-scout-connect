import React from 'react';

export const FeeReportTemplates = ({ user, docInputs, scoutPersonnelList, scoutsList }) => {
  // Helper to format numbers with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const getThaiYear = () => {
    const d = docInputs?.requestDate ? new Date(docInputs.requestDate) : new Date();
    return d.getFullYear() + 543;
  };

  const scoutTotal = (docInputs.scoutSamrong || 0) + (docInputs.scoutSamarn || 0) + (docInputs.scoutSamarnRunYai || 0) + (docInputs.scoutWisamarn || 0);
  const scoutAmount = scoutTotal * 5;
  
  const leadersAnnualTotal = (docInputs.leadersAnnual || 0);
  const leadersAnnualAmount = leadersAnnualTotal * 30;
  
  const leadersLifetimeTotal = (docInputs.leadersLifetime || 0);
  const leadersLifetimeAmount = leadersLifetimeTotal * 300;
  
  const officialsLifetimeTotal = (docInputs.officialsLifetime || 0);
  const officialsLifetimeAmount = officialsLifetimeTotal * 300;

  const totalAmount = scoutAmount + leadersAnnualAmount + leadersLifetimeAmount + officialsLifetimeAmount;

  return (
    <div className="absolute opacity-0 pointer-events-none w-0 h-0 overflow-hidden">
      {/* 1. สลช. 11.1 */}
      <div id="fee-report-slc11-1" className="w-[210mm] min-h-[297mm] p-12 text-black font-serif relative box-border text-[15px] leading-tight" style={{ backgroundColor: '#ffffff', fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
        <div className="absolute top-8 right-12 text-md font-bold">สลช. 11.1</div>
        <div className="flex justify-center mb-2">
          <div className="w-[30mm] h-[30mm]">
            <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
          </div>
        </div>
        <div className="text-center font-bold text-xl mb-4">แบบรายงานค่าบำรุงลูกเสือและบุคลากรทางการลูกเสือ ประจำปี <span className="border-b border-dotted border-black inline-block w-24">{getThaiYear()}</span></div>
        
        <div className="flex mb-2">
          <div className="w-[50%]">จาก* กองลูกเสือ <span className="border-b border-dotted border-black px-4 flex-1 inline-block text-center">{user?.schoolName}</span></div>
          <div className="w-[50%]">ถึง <span className="border-b border-dotted border-black px-4 flex-1 inline-block text-center">สพม.กท 1</span></div>
        </div>
        <div className="text-center mb-4">วันที่นำส่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.requestDate || '...........................................'}</span></div>
        
        <div className="mb-1 flex">ชื่อกองลูกเสือ <span className="border-b border-dotted border-black px-4 flex-1 ml-2">{user?.schoolName}</span></div>
        <div className="mb-1 flex">ที่อยู่ <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        <div className="flex justify-between mb-1">
          <div className="flex w-[30%]">โทรศัพท์ <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[30%]">โทรสาร <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[30%]">E-Mail: <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        </div>
        <div className="flex justify-between mb-4">
          <div className="flex w-[55%]">ชื่อผู้รับผิดชอบการนำส่งเงิน <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[40%]">ตำแหน่ง <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        </div>

        <div className="text-center font-bold mb-2 text-lg underline">รายละเอียดการจัดเก็บและนำส่งค่าบำรุง</div>
        
        <table className="w-full border-collapse border border-black text-center mb-6 text-[14px]">
          <thead>
            <tr>
              <th className="border border-black p-1" rowSpan={2}>ประเภท</th>
              <th className="border border-black p-1" rowSpan={2}>อัตรา<br/>จัดเก็บ</th>
              <th className="border border-black p-1" rowSpan={2}>จำนวนคน<br/>(1)</th>
              <th className="border border-black p-1" rowSpan={2}>หักค่าบำรุง<br/>ลูกเสือโลก (2)</th>
              <th className="border border-black p-1" colSpan={2}>เงินที่เก็บไว้ที่<br/>กองลูกเสือ</th>
              <th className="border border-black p-1" rowSpan={2}>คงเหลือนำส่ง<br/>(4)</th>
              <th className="border border-black p-1" rowSpan={2}>เงินที่นำส่ง<br/>ทั้งสิ้น<br/>อัตราต่อคน<br/>(2)+(4)</th>
            </tr>
            <tr>
              <th className="border border-black p-1">อัตราต่อคน<br/>(3)</th>
              <th className="border border-black p-1">รวมจำนวนเงิน<br/>(1)x(3)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-1 text-left px-2">ลูกเสือ</td>
              <td className="border border-black p-1">5</td>
              <td className="border border-black p-1">{scoutTotal > 0 ? scoutTotal : '-'}</td>
              <td className="border border-black p-1">
                <div>-</div>
                <div className="text-[12px]">(คนละ 0.50)</div>
              </td>
              <td className="border border-black p-1">3.15</td>
              <td className="border border-black p-1">{scoutTotal > 0 ? (scoutTotal * 3.15).toFixed(2) : '-'}</td>
              <td className="border border-black p-1">
                <div>-</div>
                <div className="text-[12px]">(คนละ 1.35)</div>
              </td>
              <td className="border border-black p-1">
                <div>{scoutTotal > 0 ? formatNumber(scoutAmount) : '-'}</div>
                <div className="text-[12px]">(คนละ 1.85)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">ผบ.ลูกเสือ<br/>ในสถานศึกษา<br/>- รายปี</td>
              <td className="border border-black p-1">30</td>
              <td className="border border-black p-1">{leadersAnnualTotal > 0 ? leadersAnnualTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{leadersAnnualTotal > 0 ? formatNumber(leadersAnnualAmount) : '-'}</div>
                <div className="text-[12px]">(คนละ 30)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">- ตลอดชีพ</td>
              <td className="border border-black p-1">300</td>
              <td className="border border-black p-1">{leadersLifetimeTotal > 0 ? leadersLifetimeTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{leadersLifetimeTotal > 0 ? formatNumber(leadersLifetimeAmount) : '-'}</div>
                <div className="text-[12px]">(คนละ 300)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">เจ้าหน้าที่<br/>ลูกเสือ/บุคลากร<br/>ทางการลูกเสือ<br/>(ตลอดชีพ)</td>
              <td className="border border-black p-1">300</td>
              <td className="border border-black p-1">{officialsLifetimeTotal > 0 ? officialsLifetimeTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{officialsLifetimeTotal > 0 ? formatNumber(officialsLifetimeAmount) : '-'}</div>
                <div className="text-[12px]">(คนละ 300)</div>
              </td>
            </tr>
            <tr className="font-bold">
              <td className="border border-black p-1" colSpan={2}>รวมทั้งสิ้น</td>
              <td className="border border-black p-1">{scoutTotal + leadersAnnualTotal + leadersLifetimeTotal + officialsLifetimeTotal}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">{scoutTotal > 0 ? (scoutTotal * 3.15).toFixed(2) : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1" style={{ backgroundColor: '#f1f5f9' }}>{formatNumber(totalAmount)}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end mt-12 pr-12 relative">
          <div className="text-center w-64">
            <div className="mb-2">ผู้นำส่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.responsibleName || ''}</span></div>
            <div className="mb-2">(ชื่อ-นามสกุล)</div>
            <div>ตำแหน่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.responsiblePosition || ''}</span></div>
          </div>
          
          {/* Red Stamp placeholder area (if needed) */}
          <div className="absolute right-4 -top-8 w-24 h-24 opacity-80 pointer-events-none">
             <img src="/logo/logo_red.png" className="w-full h-full object-contain mix-blend-multiply" />
          </div>
        </div>
        
        <div className="mt-8 text-[12px]">
          <div className="font-bold">*หมายเหตุ ให้ระบุ</div>
          <div>- จากกองลูกเสือ ถึง สำนักงานลูกเสือเขตพื้นที่การศึกษา</div>
          <div>- จากกองลูกเสือ ถึง สำนักงานลูกเสือกรุงเทพมหานคร</div>
          <div>- จากกองลูกเสือ ถึง สำนักงานลูกเสือแห่งชาติ</div>
        </div>
      </div>

      {/* 2. สลช. 11.4 */}
      <div id="fee-report-slc11-4" className="w-[210mm] min-h-[297mm] p-12 text-black font-serif relative box-border text-[15px] leading-tight" style={{ backgroundColor: '#ffffff', fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
        <div className="absolute top-8 right-12 text-md font-bold">สลช. 11.4</div>
        <div className="flex justify-center mb-2">
          <div className="w-[30mm] h-[30mm]">
            <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
          </div>
        </div>
        <div className="text-center font-bold text-xl mb-4">แบบรายงานค่าบำรุงลูกเสือและบุคลากรทางการลูกเสือ ประจำปี <span className="border-b border-dotted border-black inline-block w-24">{getThaiYear()}</span></div>
        <div className="text-center mb-4 text-[16px]">จาก สำนักงานลูกเสือเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1 ถึง สำนักงานลูกเสือแห่งชาติ</div>
        <div className="text-center mb-4">วันที่นำส่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.requestDate || '...........................................'}</span></div>
        
        <div className="mb-1 flex">ชื่อหน่วยงาน <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-center">สพม.กท 1</span></div>
        <div className="mb-1 flex">ที่อยู่ <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        <div className="flex justify-between mb-1">
          <div className="flex w-[30%]">โทรศัพท์ <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[30%]">โทรสาร <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[30%]">E-Mail: <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        </div>
        <div className="flex justify-between mb-4">
          <div className="flex w-[55%]">ชื่อผู้รับผิดชอบการนำส่งเงิน <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
          <div className="flex w-[40%]">ตำแหน่ง <span className="border-b border-dotted border-black px-4 flex-1 ml-2 text-transparent">.</span></div>
        </div>

        <div className="text-center font-bold mb-2 text-lg underline">รายละเอียดการจัดเก็บและนำส่งค่าบำรุง</div>
        
        <table className="w-full border-collapse border border-black text-center mb-6 text-[14px]">
          <thead>
            <tr>
              <th className="border border-black p-1" rowSpan={2}>ประเภท</th>
              <th className="border border-black p-1" rowSpan={2}>อัตรา<br/>จัดเก็บ</th>
              <th className="border border-black p-1" rowSpan={2}>จำนวนคน<br/>(1)</th>
              <th className="border border-black p-1" rowSpan={2}>หักค่าบำรุง<br/>ลูกเสือโลก (2)</th>
              <th className="border border-black p-1" colSpan={2}>เงินที่เก็บไว้ที่<br/>สำนักงานลูกเสือเขตพื้นที่</th>
              <th className="border border-black p-1" rowSpan={2}>คงเหลือนำส่ง<br/>(4)</th>
              <th className="border border-black p-1" rowSpan={2}>เงินที่นำส่ง<br/>ทั้งสิ้น<br/>อัตราต่อคน<br/>(2)+(4)</th>
            </tr>
            <tr>
              <th className="border border-black p-1">อัตราต่อคน<br/>(3)</th>
              <th className="border border-black p-1">รวมจำนวนเงิน<br/>(1)x(3)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-1 text-left px-2">ลูกเสือ</td>
              <td className="border border-black p-1">1.85</td>
              <td className="border border-black p-1">{scoutTotal > 0 ? scoutTotal : '-'}</td>
              <td className="border border-black p-1">
                <div>-</div>
                <div className="text-[12px]">(คนละ 0.50)</div>
              </td>
              <td className="border border-black p-1">0.90</td>
              <td className="border border-black p-1">{scoutTotal > 0 ? (scoutTotal * 0.90).toFixed(2) : '-'}</td>
              <td className="border border-black p-1">
                <div>-</div>
                <div className="text-[12px]">(คนละ 0.45)</div>
              </td>
              <td className="border border-black p-1">
                <div>{scoutTotal > 0 ? formatNumber(scoutTotal * 0.95) : '-'}</div>
                <div className="text-[12px]">(คนละ 0.95)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">ผบ.ลูกเสือ<br/>ในสถานศึกษา<br/>- รายปี</td>
              <td className="border border-black p-1">30</td>
              <td className="border border-black p-1">{leadersAnnualTotal > 0 ? leadersAnnualTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">15</td>
              <td className="border border-black p-1">{leadersAnnualTotal > 0 ? formatNumber(leadersAnnualTotal * 15) : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{leadersAnnualTotal > 0 ? formatNumber(leadersAnnualTotal * 15) : '-'}</div>
                <div className="text-[12px]">(คนละ 15)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">- ตลอดชีพ</td>
              <td className="border border-black p-1">300</td>
              <td className="border border-black p-1">{leadersLifetimeTotal > 0 ? leadersLifetimeTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">150</td>
              <td className="border border-black p-1">{leadersLifetimeTotal > 0 ? formatNumber(leadersLifetimeTotal * 150) : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{leadersLifetimeTotal > 0 ? formatNumber(leadersLifetimeTotal * 150) : '-'}</div>
                <div className="text-[12px]">(คนละ 150)</div>
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1 text-left px-2">เจ้าหน้าที่<br/>ลูกเสือ/บุคลากร<br/>ทางการลูกเสือ<br/>สังกัด สล.กทม.<br/>(ตลอดชีพ)</td>
              <td className="border border-black p-1">300</td>
              <td className="border border-black p-1">{officialsLifetimeTotal > 0 ? officialsLifetimeTotal : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">150</td>
              <td className="border border-black p-1">{officialsLifetimeTotal > 0 ? formatNumber(officialsLifetimeTotal * 150) : '-'}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">
                <div>{officialsLifetimeTotal > 0 ? formatNumber(officialsLifetimeTotal * 150) : '-'}</div>
                <div className="text-[12px]">(คนละ 150)</div>
              </td>
            </tr>
            <tr className="font-bold">
              <td className="border border-black p-1" colSpan={2}>รวมทั้งสิ้น</td>
              <td className="border border-black p-1">{scoutTotal + leadersAnnualTotal + leadersLifetimeTotal + officialsLifetimeTotal}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1">{(scoutTotal * 0.90 + leadersAnnualTotal * 15 + leadersLifetimeTotal * 150 + officialsLifetimeTotal * 150).toFixed(2)}</td>
              <td className="border border-black p-1">-</td>
              <td className="border border-black p-1" style={{ backgroundColor: '#f1f5f9' }}>
                {formatNumber(scoutTotal * 0.95 + leadersAnnualTotal * 15 + leadersLifetimeTotal * 150 + officialsLifetimeTotal * 150)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end mt-12 pr-12 relative">
          <div className="text-center w-64">
            <div className="mb-2">ผู้นำส่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.districtSenderName || ''}</span></div>
            <div className="mb-2">(ชื่อ-นามสกุล)</div>
            <div>ตำแหน่ง <span className="border-b border-dotted border-black inline-block w-48 text-center">{docInputs.districtSenderPosition || ''}</span></div>
          </div>
          
          <div className="absolute right-4 -top-8 w-24 h-24 opacity-80 pointer-events-none">
             <img src="/logo/logo_red.png" className="w-full h-full object-contain mix-blend-multiply" />
          </div>
        </div>
      </div>

      {/* 3. ตารางรายชื่อลูกเสือ */}
      <div id="fee-report-scout-table" className="w-[210mm] min-h-[297mm] p-12 text-black font-serif relative box-border text-[15px] leading-tight" style={{ backgroundColor: '#ffffff', fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
        <div className="text-center font-bold text-lg mb-2">ตารางรายชื่อลูกเสือที่ชำระค่าบำรุงประจำปี ........................</div>
        <div className="flex justify-center mb-6">
          ประกอบแบบ สลช. 11 ของ (ชื่อหน่วยงาน) <span className="border-b border-dotted border-black px-4 inline-block text-center ml-2">{user?.schoolName}</span>
        </div>
        
        <table className="w-full border-collapse border border-black text-center text-[15px]">
          <thead>
            <tr>
              <th className="border border-black p-2 w-[10%]">ลำดับ</th>
              <th className="border border-black p-2 w-[35%]">ชื่อ-สกุล</th>
              <th className="border border-black p-2 w-[25%]">เลขประจำตัวประชาชน</th>
              <th className="border border-black p-2 w-[15%]">จำนวนเงิน</th>
              <th className="border border-black p-2 w-[15%]">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            {scoutsList.length > 0 ? scoutsList.map((scout, idx) => (
              <tr key={idx} className="h-[32px]">
                <td className="border border-black p-1">{idx + 1}</td>
                <td className="border border-black p-1 text-left px-2">{scout.name}</td>
                <td className="border border-black p-1">{scout.idCard}</td>
                <td className="border border-black p-1">{scout.amount}</td>
                <td className="border border-black p-1">{scout.note}</td>
              </tr>
            )) : (
              [...Array(10)].map((_, idx) => (
                <tr key={idx} className="h-[32px]">
                  <td className="border border-black p-1">{idx + 1}</td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                </tr>
              ))
            )}
            <tr className="font-bold">
              <td className="border border-black p-2" colSpan={3}>รวมทั้งสิ้น</td>
              <td className="border border-black p-2">{scoutsList.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)}</td>
              <td className="border border-black p-2"></td>
            </tr>
          </tbody>
        </table>
        
        <div className="flex justify-end mt-12 pr-12 relative">
          <div className="text-center w-64">
            <div className="mb-2">ผู้นำส่ง <span className="border-b border-dotted border-black inline-block w-48"></span></div>
            <div className="mb-2">(ชื่อ-นามสกุล)</div>
            <div>ตำแหน่ง <span className="border-b border-dotted border-black inline-block w-48"></span></div>
          </div>
          <div className="absolute right-4 -top-8 w-24 h-24 opacity-80 pointer-events-none">
             <img src="/logo/logo_red.png" className="w-full h-full object-contain mix-blend-multiply" />
          </div>
        </div>
      </div>

      {/* 4. ตารางรายชื่อบุคลากรทางการลูกเสือ */}
      <div id="fee-report-personnel-table" className="w-[210mm] min-h-[297mm] p-12 text-black font-serif relative box-border text-[15px] leading-tight" style={{ backgroundColor: '#ffffff', fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
        <div className="text-center font-bold text-lg mb-2">ตารางรายชื่อบุคลากรทางการลูกเสือที่ชำระค่าบำรุงประจำปี ........................</div>
        <div className="flex justify-center mb-6">
          ประกอบแบบ สลช. 11 ของ (ชื่อหน่วยงาน) <span className="border-b border-dotted border-black px-4 inline-block text-center ml-2">{user?.schoolName}</span>
        </div>
        
        <table className="w-full border-collapse border border-black text-center text-[15px]">
          <thead>
            <tr>
              <th className="border border-black p-2" rowSpan={2}>ลำดับ</th>
              <th className="border border-black p-2" rowSpan={2}>ชื่อ-สกุล</th>
              <th className="border border-black p-2" rowSpan={2}>เลขประจำตัวประชาชน</th>
              <th className="border border-black p-2" colSpan={2}>ประเภท</th>
              <th className="border border-black p-2" rowSpan={2}>จำนวนเงิน</th>
              <th className="border border-black p-2" rowSpan={2}>หมายเหตุ</th>
            </tr>
            <tr>
              <th className="border border-black p-1 w-[10%]">รายปี</th>
              <th className="border border-black p-1 w-[10%]">ตลอดชีพ</th>
            </tr>
          </thead>
          <tbody>
            {scoutPersonnelList.length > 0 ? scoutPersonnelList.map((person, idx) => (
              <tr key={idx} className="h-[32px]">
                <td className="border border-black p-1">{idx + 1}</td>
                <td className="border border-black p-1 text-left px-2">{person.name}</td>
                <td className="border border-black p-1">{person.idCard}</td>
                <td className="border border-black p-1">{person.type === 'รายปี' ? '/' : ''}</td>
                <td className="border border-black p-1">{person.type === 'ตลอดชีพ' ? '/' : ''}</td>
                <td className="border border-black p-1">{person.amount}</td>
                <td className="border border-black p-1">{person.note}</td>
              </tr>
            )) : (
              [...Array(10)].map((_, idx) => (
                <tr key={idx} className="h-[32px]">
                  <td className="border border-black p-1">{idx + 1}</td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                  <td className="border border-black p-1"></td>
                </tr>
              ))
            )}
            <tr className="font-bold">
              <td className="border border-black p-2" colSpan={5}>รวมทั้งสิ้น</td>
              <td className="border border-black p-2">{scoutPersonnelList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)}</td>
              <td className="border border-black p-2"></td>
            </tr>
          </tbody>
        </table>
        
        <div className="flex justify-end mt-12 pr-12 relative">
          <div className="text-center w-64">
            <div className="mb-2">ผู้นำส่ง <span className="border-b border-dotted border-black inline-block w-48"></span></div>
            <div className="mb-2">(ชื่อ-นามสกุล)</div>
            <div>ตำแหน่ง <span className="border-b border-dotted border-black inline-block w-48"></span></div>
          </div>
          <div className="absolute right-4 -top-8 w-24 h-24 opacity-80 pointer-events-none">
             <img src="/logo/logo_red.png" className="w-full h-full object-contain mix-blend-multiply" />
          </div>
        </div>
      </div>
    </div>
  );
};
