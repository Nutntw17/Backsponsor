import Database from "better-sqlite3";
import path from "path";
import dotenv from "dotenv";
import { hashPassword } from "../src/utils/hash";

dotenv.config();

const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), "database.sqlite");

async function seed() {
  console.log("🌱 Starting database seed for SQLite...\n");
  
  let db;
  try {
    db = new Database(dbPath);
    
    // Clear existing data
    db.exec("DELETE FROM replies");
    db.exec("DELETE FROM registrations");
    db.exec("DELETE FROM events");
    db.exec("DELETE FROM users");

    // 1. Create Admin User
    const adminEmail = "admin@example.com";
    const adminPassword = "password123";
    const hashed = await hashPassword(adminPassword);
    
    db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(adminEmail, hashed);
    console.log(`✅ Admin user created (email: ${adminEmail}, password: ${adminPassword})`);

    // 2. Create Events matching Frontend structure
    const event1 = db.prepare(`
      INSERT INTO events (title, date, location, shortDescription, longDescription, image_url, boothPrice, deadline, tags, remainingSeats, totalSeats)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      JSON.stringify({ th: "งานแนวจ้างสัมมนาวิชาการเภสัชกร 2026", en: "Pharmacy Recruitment and Seminar 2026" }),
      JSON.stringify({ th: "17 พฤษภาคม 2569", en: "17 May 2026" }),
      JSON.stringify({ th: "โรงแรมสยามเซ่นทริล กรุงเทพฯ", en: "Siam Centaurice Hotel, Bangkok" }),
      JSON.stringify({ th: "งานแนวจ้างและสัมมนาวิชาการขนาดใหญ่ เป็นโอกาสประเทศจ้างหาบัณฑิตเภสัชกร", en: "Major recruitment and academic seminar event for pharmacy graduates." }),
      JSON.stringify({
        th: "งานแนวจ้างและสัมมนาวิชาการประจำปี 2569 เป็นเวทีสำคัญสำหรับผู้บริหารและนักวิชาการจากองค์กรทางเภสัชกรรมชั้นนำทั่วประเทศ\n\nเดินทางมาแสวงหาบัณฑิตเภสัชกร และลูกค้าศักยภาพจากกลุ่มเป้าหมายธุรกิจยา ผลิตภัณฑ์เพื่อสุขภาพ และบริการทางการแพทย์\n\nนอกจากการแนวจ้างแล้ว ยังมีเวที \"ศาสตร์สัมมนา\" สำหรับการอัพเดต knowledge ด้านเภสัชกรรม โรค และวัคซีน",
        en: "The 2026 Pharmacy Recruitment and Academic Seminar is a premier platform where top pharmaceutical organizations nationwide seek talented pharmacy graduates and potential customers.\n\nDiscover new talent and engage with target audiences in pharmaceuticals, health products, and medical services.\n\nBeyond recruitment, enjoy the \"Academic Forum\" for updates on pharmacy, disease management, and vaccines."
      }),
      "/recruitment2026.png",
      25000,
      JSON.stringify({ th: "30 เมษายน 2569", en: "30 April 2026" }),
      JSON.stringify({ th: ["แนวจ้าง", "สัมมนาวิชาการ"], en: ["Recruitment", "Seminar"] }),
      8,
      35
    );
    
    const event2 = db.prepare(`
      INSERT INTO events (title, date, location, shortDescription, longDescription, image_url, boothPrice, deadline, tags, remainingSeats, totalSeats)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      JSON.stringify({ th: "งานประชุมวิชาการ PRIS 2026", en: "Pharmacy Research and Innovation Summit (PRIS) 2026" }),
      JSON.stringify({ th: "15-16 ตุลาคม 2569", en: "15-16 October 2026" }),
      JSON.stringify({ th: "อิมแพ็ค ฟอรั่ม เมืองทองธานี", en: "IMPACT Forum, Muang Thong Thani" }),
      JSON.stringify({ th: "งานประชุมวิชาการเภสัชกรรมระดับชาติด้านวิจัยและนวัตกรรม", en: "The National Pharmacy Research and Innovation Summit by the Pharmacy Council." }),
      JSON.stringify({
        th: "งานประชุมวิชาการระดับชาติ ประจำปี 2569 จัดตั้งขึ้นโดยสภาเภสัชกรรม เพื่อเป็นเวทีสำคัญให้เภสัชกร นักวิชาการ และผู้เชี่ยวชาญจากทุกสาขา ได้มาร่วมแลกเปลี่ยนองค์ความรู้ ชมนวัตกรรมใหม่ ๆ และขับเคลื่อนวิชาชีพเภสัชกรรม\n\nร่วมสำรวจอนาคตแห่งสุขภาพกับบริษัทยาทั่วโลกผ่านนิทรรศการ งานวิจัยที่ทันสมัย และพื้นที่จัดแสดงนวัตกรรมระดับพรีเมียม\n\nโอกาสสำคัญในการเชื่อมโยงเครือข่ายระดับชาติ (Networking) ระหว่างบุคลากรทางการแพทย์ชั้นนำและองค์กรของคุณ",
        en: "The National Pharmacy Research and Innovation Summit (PRIS) 2026, organized by the Pharmacy Council of Thailand, serves as a premier academic platform for pharmacists, scholars, and experts to exchange knowledge and drive the pharmacy profession forward.\n\nExplore the future of healthcare alongside global pharmaceutical companies through exhibitions, cutting-edge research presentations, and premium innovation showcases.\n\nA significant opportunity for national networking among leading medical professionals and your organization."
      }),
      "/Pris2026LOGO.png",
      50000,
      JSON.stringify({ th: "30 กันยายน 2569", en: "30 September 2026" }),
      JSON.stringify({ th: ["ระดับชาติ", "นวัตกรรม"], en: ["National", "Innovation"] }),
      12,
      50
    );

    console.log("✅ Events created");

    // 3. Create Sample Registrations
    const regEvent1 = db.prepare(`
      INSERT INTO registrations (event_id, name, email, phone, company, package, budget, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(
      event1.lastInsertRowid,
      "สมชาย ใจดี",
      "somchai@techcompany.co.th",
      "081-234-5678",
      "TechCompany Co.,Ltd.",
      "Gold",
      150000,
      "สนใจร่วมเป็น Gold Sponsor ครับ รบกวนติดต่อกลับ"
    );

    db.prepare(`
      INSERT INTO registrations (event_id, name, email, phone, company, package, budget, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'contacted')
    `).run(
      event2.lastInsertRowid,
      "มาลี สวยงาม",
      "malee@designagency.com",
      "089-876-5432",
      "Design Agency",
      "Standard",
      40000,
      "ขอรายละเอียดบูธเพิ่มเติม"
    );

    console.log("✅ Registrations created");

    // 4. Create Sample Reply
    db.prepare(`
      INSERT INTO replies (registration_id, reply)
      VALUES (?, ?)
    `).run(
      regEvent1.lastInsertRowid,
      "สวัสดีครับคุณสมชาย ทางเราจะส่งเอกสารรายละเอียดแพ็กเกจ Gold ไปให้ทางอีเมลภายในวันนี้ครับ"
    );
    
    console.log("✅ Replies created");
    console.log("\n🎉 Seed completed successfully!");
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  } finally {
    if (db) db.close();
  }
}

seed();
