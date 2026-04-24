import { FastifyInstance } from "fastify";
import { ReplyController } from "./reply.controller";
import { ReplyService } from "./reply.service";

const replyResponseSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    registration_id: { type: "number" },
    reply: { type: "string" },
    created_at: { type: "string" },
  },
};

export default async function replyRoutes(fastify: FastifyInstance) {
  const replyService = new ReplyService(fastify.db);
  const replyController = new ReplyController(replyService);

  // Admin: create reply
  fastify.post(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Replies"],
        summary: "Reply to a registration (Admin)",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          required: ["registration_id", "reply"],
          properties: {
            registration_id: { type: "number" },
            reply: { type: "string" },
          },
        },
        response: {
          201: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: replyResponseSchema,
            },
          },
        },
      },
    },
    replyController.create.bind(replyController) as any
  );

  fastify.get(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Replies"],
        summary: "List latest replies (Admin)",
        security: [{ bearerAuth: [] }],
        querystring: {
          type: "object",
          properties: {
            limit: { type: "string" },
            offset: { type: "string" },
          },
        },
      },
    },
    replyController.findAll.bind(replyController) as any
  );

  // Admin: list replies for a registration
  fastify.get(
    "/:registrationId",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Replies"],
        summary: "Get replies for a registration (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            registrationId: { type: "string" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "array",
                items: replyResponseSchema,
              },
            },
          },
        },
      },
    },
    replyController.findByRegistrationId.bind(replyController) as any
  );
}
