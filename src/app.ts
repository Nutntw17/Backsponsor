import Fastify, { FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import fs from "fs";
import path from "path";

// Plugins
import dbPlugin from "./plugins/db";
import jwtPlugin from "./plugins/jwt";
import swaggerPlugin from "./plugins/swagger";

// Routes
import authRoutes from "./modules/auth/auth.route";
import eventRoutes from "./modules/event/event.route";
import registrationRoutes from "./modules/registration/registration.route";
import replyRoutes from "./modules/reply/reply.route";
import uploadRoutes from "./modules/upload/upload.route";
import siteRoutes from "./modules/site/site.route";

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: "info",
      transport: {
        target: "pino-pretty",
        options: {
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname",
          colorize: true,
        },
      },
    },
  });

  // --- Register plugins ---

  // CORS
  await app.register(cors, {
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  });

  // Swagger (must be registered before routes)
  await app.register(swaggerPlugin);

  // Multipart (file uploads)
  await app.register(multipart, {
    limits: {
      fileSize: parseInt(process.env.MAX_FILE_SIZE || "5242880", 10), // 5MB default
    },
  });

  // Static file serving for uploads
  await app.register(fastifyStatic, {
    root: path.resolve(process.env.UPLOAD_DIR || "./uploads"),
    prefix: "/uploads/",
    decorateReply: false,
  });

  // Database
  await app.register(dbPlugin);

  // JWT
  await app.register(jwtPlugin);

  // --- Register routes ---

  await app.register(authRoutes, { prefix: "/auth" });
  await app.register(eventRoutes, { prefix: "/events" });
  await app.register(registrationRoutes, { prefix: "/registrations" });
  await app.register(replyRoutes, { prefix: "/replies" });
  await app.register(uploadRoutes, { prefix: "/upload" });
  await app.register(siteRoutes, { prefix: "/site" });

  function resolveAdminDist(): string | null {
    const fromCwd = path.resolve(process.cwd(), "admin/dist");
    const fromFile = path.join(__dirname, "../admin/dist");
    if (fs.existsSync(path.join(fromCwd, "index.html"))) return fromCwd;
    if (fs.existsSync(path.join(fromFile, "index.html"))) return fromFile;
    return null;
  }

  const adminDist = resolveAdminDist();
  if (adminDist) {
    await app.register(fastifyStatic, {
      root: adminDist,
      prefix: "/admin/",
      decorateReply: false,
    });
    app.get("/admin", async (_request, reply) => {
      return reply.redirect("/admin/");
    });
    app.log.info(`Admin UI: ${adminDist}`);
  } else {
    const helpHtml = `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"/><title>Admin — ยังไม่ได้ build</title><style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.5}code{background:#eee;padding:.1em .35em;border-radius:4px}</style></head><body><h1>ยังไม่มีไฟล์ Admin (React)</h1><p>รันคำสั่งนี้ที่โฟลเดอร์โปรเจกต์ แล้วรีสตาร์ต API:</p><pre><code>npm run admin:build</code></pre><p>หรือพัฒนาแยกด้วย Vite (พอร์ต 5173):</p><pre><code>npm run admin:dev</code></pre><p>แล้วเปิด <a href="http://127.0.0.1:5173/admin/">http://127.0.0.1:5173/admin/</a></p></body></html>`;
    app.get("/admin", async (_request, reply) => {
      return reply.type("text/html; charset=utf-8").send(helpHtml);
    });
    app.get("/admin/", async (_request, reply) => {
      return reply.type("text/html; charset=utf-8").send(helpHtml);
    });
    app.log.warn(
      "Admin UI not built. Run: npm run admin:build (or npm run admin:dev for Vite)"
    );
  }

  app.get("/", async (_request, reply) => {
    const html = `<!DOCTYPE html>
<html lang="th"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Event API</title>
<style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem;line-height:1.5}
.warn{background:#fff3cd;border:1px solid #ffc107;padding:.75rem 1rem;border-radius:8px;margin:1rem 0}
code{background:#f0f0f0;padding:.15em .4em;border-radius:4px}</style></head><body>
<h1>Event Management API</h1>
<div class="warn"><strong>สำคัญ:</strong> เปิดในเบราว์เซอร์ต้องใช้ <code>http://</code> เท่านั้น <strong>ไม่ใช่</strong> <code>https://</code>
ถ้าใช้ https จะขึ้นว่า “invalid response” / เข้าไม่ได้</div>
<p>ลิงก์ทดสอบ:</p>
<ul>
<li><a href="/docs">Swagger /docs</a></li>
<li><a href="/admin/">Admin React /admin/</a> (ต้องรัน <code>npm run admin:build</code> ก่อน)</li>
<li><a href="/health">Health /health</a></li>
</ul>
</body></html>`;
    return reply.type("text/html; charset=utf-8").send(html);
  });

  // Health check
  app.get(
    "/health",
    {
      schema: {
        tags: ["Health"],
        summary: "Health check",
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              timestamp: { type: "string" },
            },
          },
        },
      },
    },
    async () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
    })
  );

  return app;
}
