import "./globals.css";

export const metadata = {
  title: "SESAO 1 Scout Connect - ระบบจัดการค่าบำรุงลูกเสือ สพม.กท 1",
  description: "ระบบอำนวยความสะดวกในการจัดเก็บ นำส่งเงินค่าบำรุงลูกเสือ และสร้างแบบรายงาน สลช.11 อัตโนมัติ",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Sarabun:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sarabun bg-[#FAF9F5] text-slate-900 selection:bg-yellow-400 selection:text-black">
        {children}
      </body>
    </html>
  );
}

