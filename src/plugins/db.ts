import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    db: Database.Database;
  }
}

async function dbPlugin(fastify: FastifyInstance) {
  const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), "database.sqlite");
  
  if (dbPath === "database.sqlite") {
    fastify.log.info({ dbPath }, "Using default SQLite database file");
  }

  // Create SQLite connection
  let db: Database.Database;
  try {
    db = new Database(dbPath);
    // Optimizations for SQLite performance
    db.pragma("journal_mode = WAL");
    db.pragma("synchronous = normal");
    db.pragma("temp_store = memory");
    db.pragma("foreign_keys = ON");
    db.pragma("mmap_size = 30000000000"); // Use memory mapped I/O
    db.pragma("cache_size = -64000"); // 64MB cache
    
    fastify.log.info("✅ SQLite connected");
  } catch (err) {
    fastify.log.error({ err }, "❌ SQLite connection failed");
    throw err;
  }

  fastify.decorate("db", db);

  fastify.addHook("onClose", async () => {
    db.close();
    fastify.log.info("SQLite database closed");
  });
}

export default fp(dbPlugin, { name: "db" });
