import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import path from "path";
import fs from "fs";
import { pipeline } from "stream/promises";
import { success, error } from "../../utils/response";

export default async function uploadRoutes(fastify: FastifyInstance) {
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");

  // Ensure upload directory exists
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  fastify.post(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Upload"],
        summary: "Upload an image (Admin)",
        description: "Upload an image file. Returns the file URL.",
        security: [{ bearerAuth: [] }],
        consumes: ["multipart/form-data"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "object",
                properties: {
                  url: { type: "string" },
                  filename: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const data = await request.file();

        if (!data) {
          return reply.status(400).send(error("No file uploaded"));
        }

        // Validate file type
        const allowedTypes = [
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
          "image/svg+xml",
        ];
        if (!allowedTypes.includes(data.mimetype)) {
          return reply
            .status(400)
            .send(
              error(
                "Invalid file type. Allowed: JPEG, PNG, GIF, WebP, SVG"
              )
            );
        }

        // Generate unique filename
        const ext = path.extname(data.filename);
        const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
        const filePath = path.join(uploadDir, uniqueName);

        // Save file
        await pipeline(data.file, fs.createWriteStream(filePath));

        const fileUrl = `/uploads/${uniqueName}`;

        return reply.send(
          success("File uploaded successfully", {
            url: fileUrl,
            filename: uniqueName,
          })
        );
      } catch (err) {
        request.log.error(err);
        return reply.status(500).send(error("Failed to upload file"));
      }
    }
  );
}
