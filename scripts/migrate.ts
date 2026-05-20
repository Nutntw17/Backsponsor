import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), "database.sqlite");

const CREATE_TABLES = `
  -- Users table (admin only)
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Events table
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    location TEXT NOT NULL,
    shortDescription TEXT NOT NULL,
    longDescription TEXT NOT NULL,
    image_url TEXT,
    boothPrice INTEGER DEFAULT 0,
    deadline TEXT NOT NULL,
    tags TEXT NOT NULL,
    remainingSeats INTEGER DEFAULT 0,
    totalSeats INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Registrations table
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    company TEXT,
    package TEXT,
    budget INTEGER,
    logo_url TEXT,
    message TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'contacted')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Replies table
  CREATE TABLE IF NOT EXISTS replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    reply TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Indexes for performance
  CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
  CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
  CREATE INDEX IF NOT EXISTS idx_replies_registration_id ON replies(registration_id);
  CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
`;

async function migrate() {
  console.log("🔄 Running database migrations on SQLite:", dbPath, "\n");

  let db;
  try {
    db = new Database(dbPath);
    db.exec(CREATE_TABLES);
    console.log("✅ Tables created successfully:");
    console.log("   • users");
    console.log("   • events");
    console.log("   • registrations");
    console.log("   • replies");
    console.log("   • indexes created\n");
    console.log("🎉 Migration completed!");
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  } finally {
    if (db) db.close();
  }
}

migrate();
