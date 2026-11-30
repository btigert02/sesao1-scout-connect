import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import * as xlsx from 'xlsx';

// Fallback mock data in case the Excel file is not present
const FALLBACK_SCHOOLS = [
  { id: 'sch-10012001', code: '10012001', name: 'โรงเรียนสวนกุหลาบวิทยาลัย', smis: '10012001', address: '88 ถ.ตรีเพชร แขวงวังบูรพาภิรมย์ เขตพระนคร กรุงเทพฯ 10200', phone: '02-225-5605' },
  { id: 'sch-10012002', code: '10012002', name: 'โรงเรียนสามเสนวิทยาลัย', smis: '10012002', address: '132/11 ซอยพระราม 6 ซอย 37 แขวงพญาไท เขตพญาไท กรุงเทพฯ 10400', phone: '02-279-1992' },
  { id: 'sch-10012003', code: '10012003', name: 'โรงเรียนโยธินบูรณะ', smis: '10012003', address: '1162 ถ.ประชาราษฎร์ สาย 1 แขวงบางซื่อ เขตบางซื่อ กรุงเทพฯ 10800', phone: '02-586-9311' }
];

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', '2569-1-schoolInAreaList.xlsx');
    
    // Check if the file exists
    if (!fs.existsSync(filePath)) {
      console.warn(`Excel file not found at ${filePath}. Returning fallback data.`);
      return NextResponse.json({ success: true, data: FALLBACK_SCHOOLS, source: 'mock' });
    }

    // Read the Excel file
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0]; // Assuming data is in the first sheet
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    // Map Excel rows to our expected school object structure
    // We assume the Excel has columns like "รหัสโรงเรียน" (smis), "ชื่อโรงเรียน", "ที่อยู่", "หมายเลขโทรศัพท์"
    const schools = data.map((row, index) => {
      // Create a flexible mapping in case column names are slightly different
      const smis = row['รหัสโรงเรียน'] || row['smis'] || row['รหัส SMIS'] || row['Code'] || `mock-${index}`;
      const name = row['ชื่อโรงเรียน'] || row['School Name'] || row['Name'] || `Unknown School ${index}`;
      const address = row['ที่อยู่โรงเรียน'] || row['ที่อยู่'] || row['Address'] || '';
      const phone = row['หมายเลขโทรศัพท์'] || row['เบอร์โทร'] || row['Phone'] || '';

      return {
        id: `sch-${smis}`,
        code: String(smis),
        name: name,
        smis: String(smis),
        address: address,
        phone: phone
      };
    }).filter(s => s.name !== `Unknown School ${index}`); // Simple filter for invalid rows

    return NextResponse.json({ success: true, data: schools, source: 'excel' });
  } catch (error) {
    console.error('Error parsing school Excel file:', error);
    return NextResponse.json({ success: false, error: 'Failed to read school database', data: FALLBACK_SCHOOLS, source: 'mock-error' }, { status: 500 });
  }
}
