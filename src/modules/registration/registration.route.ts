import { FastifyInstance } from "fastify";
import { RegistrationController } from "./registration.controller";
import { RegistrationService } from "./registration.service";

const registrationResponseSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    event_id: { type: "number" },
    name: { type: "string" },
    email: { type: "string" },
    phone: { type: "string" },
    message: { type: "string", nullable: true },
    status: { type: "string", enum: ["pending", "contacted"] },
    created_at: { type: "string" },
    event_title: { type: "string" },
  },
};

export default async function registrationRoutes(fastify: FastifyInstance) {
  const registrationService = new RegistrationService(fastify.db);
  const registrationController = new RegistrationController(
    registrationService
  );

  // Public: user registers for event
  fastify.post(
    "/",
    {
      schema: {
        tags: ["Registrations"],
        summary: "Register for an event",
        description: "Public endpoint for users to register for events",
        body: {
          type: "object",
          required: ["event_id", "name", "email", "phone"],
          properties: {
            event_id: { type: "number" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
            message: { type: "string" },
          },
        },
        response: {
          201: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: registrationResponseSchema,
            },
          },
        },
      },
    },
    registrationController.create.bind(registrationController) as any
  );

  // Public: customer checks replies with email (no auth)
  fastify.get(
    "/lookup/:id",
    {
      schema: {
        tags: ["Registrations"],
        summary: "Lookup registration and replies by email",
        description:
          "Lets an applicant see admin replies after verifying their email",
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        querystring: {
          type: "object",
          required: ["email"],
          properties: {
            email: { type: "string", format: "email" },
          },
        },
      },
    },
    registrationController.lookupPublic.bind(registrationController) as any
  );

  // Admin: all registrations (filter + pagination)
  fastify.get(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Registrations"],
        summary: "List all registrations (Admin)",
        security: [{ bearerAuth: [] }],
        querystring: {
          type: "object",
          properties: {
            status: { type: "string", enum: ["pending", "contacted"] },
            event_id: { type: "string" },
            q: { type: "string" },
            limit: { type: "string" },
            offset: { type: "string" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "object",
                properties: {
                  rows: {
                    type: "array",
                    items: registrationResponseSchema,
                  },
                  total: { type: "number" },
                  limit: { type: "number" },
                  offset: { type: "number" },
                },
              },
            },
          },
        },
      },
    },
    registrationController.findAll.bind(registrationController) as any
  );

  fastify.get(
    "/summary",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Registrations"],
        summary: "Registration summary (Admin)",
        security: [{ bearerAuth: [] }],
      },
    },
    registrationController.summary.bind(registrationController) as any
  );

  // Admin: view registrations for an event
  fastify.get(
    "/event/:eventId",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Registrations"],
        summary: "Get registrations by event (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            eventId: { type: "string" },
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
                items: registrationResponseSchema,
              },
            },
          },
        },
      },
    },
    registrationController.findByEventId.bind(registrationController) as any
  );

  // Admin: single registration with event title
  fastify.get(
    "/:id",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Registrations"],
        summary: "Get registration by ID (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: registrationResponseSchema,
            },
          },
        },
      },
    },
    registrationController.findById.bind(registrationController) as any
  );

  // Admin: update registration status
  fastify.put(
    "/:id/status",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Registrations"],
        summary: "Update registration status (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        body: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["pending", "contacted"],
            },
          },
        },
      },
    },
    registrationController.updateStatus.bind(registrationController) as any
  );
}
