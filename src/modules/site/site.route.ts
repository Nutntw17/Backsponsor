import { FastifyInstance } from "fastify";
import { SiteController } from "./site.controller";
import { SiteService } from "./site.service";

const settingRowSchema = {
  type: "object",
  properties: {
    key: { type: "string" },
    value: { type: "object", additionalProperties: true },
    updated_at: { type: "string" },
  },
};

export default async function siteRoutes(fastify: FastifyInstance) {
  const siteService = new SiteService(fastify.db);
  const siteController = new SiteController(siteService);

  fastify.get(
    "/public",
    {
      schema: {
        tags: ["Site"],
        summary: "Public site content for frontend",
        description:
          "Key/value JSON used by the marketing site (hero, contact, footer, etc.)",
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "object",
                additionalProperties: {
                  type: "object",
                  additionalProperties: true,
                },
              },
            },
          },
        },
      },
    },
    siteController.getPublic.bind(siteController) as any
  );

  fastify.get(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Site"],
        summary: "List all site settings (Admin)",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "array",
                items: settingRowSchema,
              },
            },
          },
        },
      },
    },
    siteController.getAll.bind(siteController) as any
  );

  fastify.put(
    "/:key",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Site"],
        summary: "Create or update one site block (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            key: { type: "string" },
          },
        },
        body: {
          type: "object",
          required: ["value"],
          properties: {
            value: { type: "object", additionalProperties: true },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: settingRowSchema,
            },
          },
        },
      },
    },
    siteController.upsert.bind(siteController) as any
  );
}
