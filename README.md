# 🎓 SPU ICT Web Portfolio (Single-Page Application)
> Modern Web Portfolio สำหรับนักศึกษา สาขาเทคโนโลยีสารสนเทศและการสื่อสาร (ICT) มหาวิทยาลัยศรีปทุม (SPU)
> พัฒนาด้วย **HTML5**, **Tailwind CSS**, และ **Vanilla JavaScript**

---

## 🎨 องค์ประกอบการออกแบบ (Random Presets Selected)
1. **[RANDOM COLOR PALETTE]**: **Cyan / Teal (Electric Cyan & Modern Teal)**
   - โทนสีไฮเทคทันสมัยสำหรับนักศึกษาและนักพัฒนาเทคโนโลยี พร้อมเอฟเฟกต์เรืองแสง (Neon Glow)
2. **[RANDOM TEMPLATE STYLE]**: **Modern Glassmorphism (กระจกใสเบลอ)**
   - การ์ดกระจกใส Frosted Glass พร้อม `backdrop-blur-xl`, เส้นขอบเงาสะท้อนแสง (Border Shimmer) และ Animated Background Orbs
3. **[RANDOM NAV LAYOUT]**: **รูปแบบที่ 1: Sticky Left Vertical Sidebar**
   - เมนูแนวตั้งตรึงชิดซ้ายบนหน้าจอ Desktop พร้อมระบบ Scroll-Spy และแถบเมนูพับเปิด-ปิดสำหรับ Mobile/Tablet

---

## 🌟 ฟีเจอร์หลัก (Key Features)

### 1. 🌐 ระบบสลับ 2 ภาษาอัตโนมัติ `[TH / EN]`
- ปุ่มสลับภาษาที่มุมขวาบนของหน้าจอ
- สลับเนื้อหาทั้งหมดของทั้ง 6 หมวดหมู่แบบเรียลไทม์ (i18n)

### 2. 👤 6 หัวข้อสำคัญครบถ้วน (ตามลำดับ)
1. **ข้อมูลส่วนตัว (Personal Details & Hero Section)**:
   - ชื่อ-นามสกุล, สถาบันการศึกษา, คณะ ICT ม.ศรีปทุม, GPAX 3.82 (เกียรตินิยมอันดับ 1)
   - อีเมล, เบอร์โทรศัพท์, ที่อยู่, GitHub, LinkedIn
   - ปุ่ม **`[เปลี่ยนรูปโปรไฟล์]`**: เลือกภาพถ่ายจากเครื่องและเปลี่ยนทันที พร้อมพรีวิวสด
   - ปุ่มดาวน์โหลด Resume (PDF) พร้อมสั่งพิมพ์ได้ทันที
2. **ประวัติการศึกษา (Education)**:
   - การ์ดระดับปริญญาตรี วท.บ. สาขา ICT มหาวิทยาลัยศรีปทุม, GPAX, ทุนการศึกษา และรายวิชาหลัก
3. **ทักษะ (Skills - 4 หมวดหมู่)**:
   - Programming Languages (JS, TS, Python, SQL, C#, Go)
   - Frontend Development (HTML5, Tailwind, React, Next.js, Vue)
   - Backend & Database (Node.js, Cloudflare D1, PostgreSQL, MongoDB, Redis)
   - Tools & DevOps (Git, Docker, Postman, Figma, Cloudflare Pages/R2)
4. **ประสบการณ์ทำงาน (Work Experience Timeline)**:
   - ไทม์ไลน์แสดงงานฝึกงาน Full-Stack Intern, งาน Freelance Web Developer และงานผู้ช่วยสอน (TA) ในมหาวิทยาลัย
5. **ผลงานของฉัน (My Projects - Dynamic Grid & Image CRUD)**:
   - ปุ่มกรองหมวดหมู่: `[ทั้งหมด]`, `[Full-Stack]`, `[Frontend]`, `[Backend]`
   - ระบบ CRUD สมบูรณ์แบบ:
     - `[➕ เพิ่มผลงานใหม่]`
     - `[✏️ แก้ไข]`
     - `[🗑️ ลบ]`
     - `[📷 ใส่/เปลี่ยนรูปภาพผลงาน]`
6. **การฝึกอบรม (Training & Certifications - PDF Attachment CRUD)**:
   - ระบบ CRUD สำหรับใบรับรองคุณวุฒิ
   - ปุ่ม **`[📄 เปิดดู PDF]`**: พรีวิวเอกสาร PDF ใน Modal Popup หรือเปิดในแท็บใหม่
   - ปุ่ม **`[📎 แนบไฟล์ PDF]`**: อัปโหลดไฟล์ PDF จากเครื่องเข้าสู่ระบบจัดเก็บได้ทันที

---

## ⚙️ ระบบเสริม (Extra Utilities)
- **Dark/Light Theme Toggle**: สลับโหมดมืด / สว่างได้ง่าย พร้อมบันทึกสถานะลงใน LocalStorage
- **Toast Notification**: ป๊อปอัปแจ้งเตือนสวยงามเมื่อบันทึกข้อมูล ลบ หรืออัปโหลดรูปภาพ/PDF สำเร็จ
- **IndexedDB Persistent Storage**: รองรับการจัดเก็บไฟล์ภาพและ PDF ขนาดใหญ่โดยไม่ติดโควตา 5MB ของ LocalStorage

---

## ☁️ Cloudflare Ready (D1 & R2)
โปรเจกต์นี้จัดเตรียมโครงสร้าง Cloudflare Pages, D1 Database และ R2 Storage Bucket ไว้อย่างครบถ้วน:

### โครงสร้างไฟล์ Cloudflare:
- `wrangler.toml` : การตั้งค่า Pages, D1 Database Binding (`DB`) และ R2 Bucket (`PORTFOLIO_BUCKET`)
- `schema.sql` : คำสั่งสร้างตารางและ Initial Data สำหรับ Cloudflare D1
- `functions/api/projects.js` : Cloudflare Pages Functions รองรับ GET, POST, PUT, DELETE
- `functions/api/certificates.js` : Cloudflare Pages Functions รองรับการจัดการใบรับรอง
- `functions/api/upload.js` : Cloudflare Pages Functions รับอัปโหลดไฟล์ไปยัง Cloudflare R2

---

## 🚀 วิธีการทดสอบและรันโปรเจกต์ (Getting Started)

### 1. เปิดใช้งานแบบ Local Static Web
เพียงเปิดไฟล์ `index.html` บนเว็บเบราว์เซอร์ใดก็ได้ เช่น Google Chrome, Edge, หรือ Safari
หรือใช้โปรแกรม Local Server เช่น VS Code Live Server หรือ Python HTTP Server:

```bash
# รันผ่าน Python
python -m http.server 8080
# หรือผ่าน npx serve
npx serve .
```

### 2. ติดตั้งและ Deploy ไปยัง Cloudflare Pages
```bash
# 1. ติดตั้ง Wrangler CLI
npm install -g wrangler

# 2. ล็อกอินบัญชี Cloudflare
wrangler login

# 3. สร้าง D1 Database
wrangler d1 create spu_portfolio_db

# 4. นำ Database ID ที่ได้ไปใส่ใน wrangler.toml และรัน Schema SQL
wrangler d1 execute spu_portfolio_db --file=./schema.sql

# 5. สร้าง R2 Bucket สำหรับเก็บไฟล์
wrangler r2 bucket create spu-portfolio-media

# 6. Deploy ขึ้นสู่ Cloudflare Pages
wrangler pages deploy . --project-name=spu-ict-portfolio
```

---
**พัฒนาโดย:** ธนภัทร วิจิตรปัญญากุล  
สาขาเทคโนโลยีสารสนเทศและการสื่อสาร (ICT) คณะเทคโนโลยีสารสนเทศ มหาวิทยาลัยศรีปทุม (SPU)
