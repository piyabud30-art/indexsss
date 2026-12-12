-- ============================================================
-- Cloudflare D1 Database Schema for SPU ICT Web Portfolio
-- Database Name: spu_portfolio_db
-- ============================================================

-- 1. Profile Details Table
DROP TABLE IF EXISTS profile;
CREATE TABLE IF NOT EXISTS profile (
    id TEXT PRIMARY KEY,
    name_th TEXT NOT NULL,
    name_en TEXT NOT NULL,
    title_th TEXT NOT NULL,
    title_en TEXT NOT NULL,
    university_th TEXT NOT NULL,
    university_en TEXT NOT NULL,
    faculty_th TEXT NOT NULL,
    faculty_en TEXT NOT NULL,
    gpax TEXT NOT NULL,
    honors_th TEXT NOT NULL,
    honors_en TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    location_th TEXT NOT NULL,
    location_en TEXT NOT NULL,
    github TEXT,
    linkedin TEXT,
    avatar_url TEXT,
    bio_th TEXT,
    bio_en TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Projects Table
DROP TABLE IF EXISTS projects;
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title_th TEXT NOT NULL,
    title_en TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('Full-Stack', 'Frontend', 'Backend')),
    description_th TEXT NOT NULL,
    description_en TEXT NOT NULL,
    tags TEXT NOT NULL, -- Stored as comma-separated or JSON string
    image_url TEXT,
    demo_url TEXT,
    github_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Certifications Table
DROP TABLE IF EXISTS certifications;
CREATE TABLE IF NOT EXISTS certifications (
    id TEXT PRIMARY KEY,
    title_th TEXT NOT NULL,
    title_en TEXT NOT NULL,
    issuer_th TEXT NOT NULL,
    issuer_en TEXT NOT NULL,
    issue_date TEXT NOT NULL,
    credential_id TEXT,
    pdf_url TEXT, -- URL in Cloudflare R2 bucket or Base64 URI
    skills TEXT, -- Comma-separated tags
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Initial Seed Data
-- ============================================================

-- Profile Seed
INSERT INTO profile (
    id, name_th, name_en, title_th, title_en, university_th, university_en,
    faculty_th, faculty_en, gpax, honors_th, honors_en, email, phone,
    location_th, location_en, github, linkedin, avatar_url, bio_th, bio_en
) VALUES (
    'profile-1',
    'ปิยบุตร พ.',
    'Piyabud P.',
    'นักศึกษา ICT ชั้นปีที่ 4 & Aspiring Full-Stack Software Engineer',
    'Senior ICT Student & Aspiring Full-Stack Software Engineer',
    'มหาวิทยาลัยศรีปทุม (Sripatum University - SPU)',
    'Sripatum University (SPU)',
    'คณะเทคโนโลยีสารสนเทศ สาขาเทคโนโลยีสารสนเทศและการสื่อสาร (ICT)',
    'School of Information Technology, Information & Communication Technology (ICT)',
    '3.82',
    'เกียรตินิยมอันดับ 1',
    'First-Class Honors Candidate',
    'piyabud.p@spu.ac.th',
    '089-456-7890',
    'กรุงเทพมหานคร, ประเทศไทย',
    'Bangkok, Thailand',
    'https://github.com/piyabud-p',
    'https://linkedin.com/in/piyabud-p',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    'นักศึกษาชั้นปีที่ 4 คณะเทคโนโลยีสารสนเทศ สาขาเทคโนโลยีสารสนเทศและการสื่อสาร (ICT) มหาวิทยาลัยศรีปทุม มีความหลงใหลในการพัฒนา Modern Web Application, Cloud Native Solutions และระบบฐานข้อมูลประสิทธิภาพสูง',
    'Senior student in Information and Communication Technology (ICT) at Sripatum University (SPU). Passionate about Modern Web Applications, Cloud Native Solutions, and high-performance databases.'
);

-- Projects Seed
INSERT INTO projects (id, title_th, title_en, category, description_th, description_en, tags, image_url, demo_url, github_url)
VALUES
(
    'proj-1',
    'SPU Smart Campus Facility & Lab Booking System',
    'SPU Smart Campus Facility & Lab Booking System',
    'Full-Stack',
    'ระบบบริหารจัดการและจองห้องปฏิบัติการคอมพิวเตอร์ อาคารเรียน และอุปกรณ์ไอทีสำหรับนักศึกษาและอาจารย์มหาวิทยาลัยศรีปทุม',
    'Comprehensive facility and lab room booking platform for Sripatum University students and faculty members.',
    'React,Node.js,Cloudflare D1,Tailwind CSS,JWT',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    'https://spu-smartcampus.pages.dev',
    'https://github.com/thanaphat-ict/spu-smart-campus'
),
(
    'proj-2',
    'SPU ICT Alumni Hub & Developer Showcase',
    'SPU ICT Alumni Hub & Developer Showcase',
    'Full-Stack',
    'แพลตฟอร์มเครือข่ายศิษย์เก่าและนักศึกษาไอซีทีมหาวิทยาลัยศรีปทุม รวบรวมโปรไฟล์พอร์ตโฟลิโอ ตำแหน่งงานไอที',
    'Alumni network and student portfolio showcase hub for SPU ICT graduates, featuring job boards and verified skill badges.',
    'Next.js,TypeScript,Tailwind CSS,PostgreSQL',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    'https://spu-alumni-hub.pages.dev',
    'https://github.com/thanaphat-ict/spu-ict-alumni-network'
),
(
    'proj-3',
    'Cloudflare Edge Crypto & FinTech Analytics Dashboard',
    'Cloudflare Edge Crypto & FinTech Analytics Dashboard',
    'Frontend',
    'แดชบอร์ดติดตามราคาเงินดิจิทัลและสินทรัพย์แบบเรียลไทม์ผ่าน WebSocket แสดงผลด้วย Interactive Charts ออกแบบ Glassmorphism',
    'Real-time cryptocurrency and fintech market analytics dashboard powered by WebSockets and dynamic candlestick charts.',
    'Vanilla JS,Tailwind CSS,Chart.js,WebSocket API',
    'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=800&q=80',
    'https://crypto-edge-dashboard.pages.dev',
    'https://github.com/thanaphat-ict/crypto-fintech-dashboard'
),
(
    'proj-4',
    'High-Performance Serverless E-Commerce API Gateway',
    'High-Performance Serverless E-Commerce API Gateway',
    'Backend',
    'REST API ไมโครเซอร์วิสความเร็วสูงสำหรับระบบสั่งซื้อและชำระเงิน ทำงานบน Cloudflare Workers และ D1 Database',
    'Ultra-fast serverless API gateway for high-traffic e-commerce transactions and checkout processing, hosted on Cloudflare Workers.',
    'Node.js,Cloudflare Workers,Cloudflare D1,Redis',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    'https://ecommerce-api.pages.dev/api/docs',
    'https://github.com/thanaphat-ict/serverless-ecommerce-api'
);

-- Certifications Seed
INSERT INTO certifications (id, title_th, title_en, issuer_th, issuer_en, issue_date, credential_id, pdf_url, skills)
VALUES
(
    'cert-1',
    'AWS Certified Cloud Practitioner (CLF-C02)',
    'AWS Certified Cloud Practitioner (CLF-C02)',
    'Amazon Web Services (AWS)',
    'Amazon Web Services (AWS)',
    '2025',
    'AWS-98234120',
    '',
    'Cloud Architecture,AWS IAM,EC2 & S3,Security'
),
(
    'cert-2',
    'Meta Front-End Developer Professional Certificate',
    'Meta Front-End Developer Professional Certificate',
    'Meta (Coursera)',
    'Meta (Coursera)',
    '2024',
    'META-FE-782194',
    '',
    'React,JavaScript,Responsive Design,UI/UX'
),
(
    'cert-3',
    'Cloudflare Workers & Serverless Applications Specialist',
    'Cloudflare Workers & Serverless Applications Specialist',
    'Cloudflare Academy',
    'Cloudflare Academy',
    '2025',
    'CF-DEV-99231',
    '',
    'Cloudflare Workers,D1 SQL,R2 Storage,Edge Computing'
),
(
    'cert-4',
    'รางวัลรองชนะเลิศอันดับ 1 SPU Smart Campus Hackathon 2024',
    '1st Runner-Up Award: SPU Smart Campus Hackathon 2024',
    'ศูนย์นวัตกรรมและเทคโนโลยี มหาวิทยาลัยศรีปทุม',
    'Sripatum University Innovation Center',
    '2024',
    'SPU-HACK-2024-02',
    '',
    'IoT Solutions,Rapid Prototyping,Full-Stack Dev,Pitching'
);
