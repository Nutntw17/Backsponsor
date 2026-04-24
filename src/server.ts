import dotenv from "dotenv";
dotenv.config();

import { buildApp } from "./app";

async function start() {
  const app = await buildApp();

  const port = parseInt(process.env.PORT || "3000", 10);
  const host = process.env.HOST || "0.0.0.0";

  try {
    await app.listen({ port, host });

    console.log(`
╔══════════════════════════════════════════════════╗
║       🚀 Event Management API Server            ║
╠══════════════════════════════════════════════════╣
║  เปิดในเบราว์เซอร์: ใช้ http:// เท่านั้น (ไม่ใช่ https)   ║
║  Server:  http://${host}:${port}                  ║
║  Admin:   http://${host}:${port}/admin/           ║
║  Docs:    http://${host}:${port}/docs             ║
║  Health:  http://${host}:${port}/health           ║
╚══════════════════════════════════════════════════╝
    `);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
