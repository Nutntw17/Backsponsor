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

    // 2. Create Events with Packages
    const event1 = db.prepare(`
      INSERT INTO events (title, description, date, location, packages)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      "Tech Conference 2026",
      "งานเทคโนโลยีที่ยิ่งใหญ่ที่สุดแห่งปี รวมนักพัฒนาและผู้ประกอบการ",
      "2026-10-15 09:00:00",
      "BITEC Bangna, Hall 98-99",
      JSON.stringify([
          { name: "Gold", price: 150000, details: ["บูธขนาด 4x4m", "โลโก้บนเวทีหลัก", "พูดบนเวที 20 นาที"] },
          { name: "Silver", price: 80000, details: ["บูธขนาด 2x2m", "โลโก้ขนาดกลาง"] },
          { name: "Bronze", price: 40000, details: ["โลโก้บนป้ายไวนิล", "บัตรเข้างาน 2 ใบ"] }
      ])
    );
    
    const event2 = db.prepare(`
      INSERT INTO events (title, description, date, location, packages)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      "Creative Design Workshop",
      "เวิร์กชอปด้านการออกแบบ UI/UX รวบรวมดีไซเนอร์ชั้นนำและตัวแทนเอเจนซี่",
      "2026-08-10 17:00:00",
      "Co-Working Space, Sukhumvit",
      JSON.stringify([
          { name: "Platinum", price: 100000, details: ["แจกสินค้าบนโต๊ะทุกที่นั่ง", "Mention ตอนเปิดงาน"] },
          { name: "Standard", price: 30000, details: ["โลโก้ท้ายงาน"] }
      ])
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
