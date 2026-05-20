import { FastifyInstance } from "fastify";
import { EventController } from "./event.controller";
import { EventService } from "./event.service";

const localizedStringSchema = {
  type: "object",
  properties: {
    th: { type: "string" },
    en: { type: "string" }
  },
  required: ["th", "en"]
};

const localizedStringArraySchema = {
  type: "object",
  properties: {
    th: { type: "array", items: { type: "string" } },
    en: { type: "array", items: { type: "string" } }
  },
  required: ["th", "en"]
};

const eventResponseSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    title: localizedStringSchema,
    date: localizedStringSchema,
    location: localizedStringSchema,
    shortDescription: localizedStringSchema,
    longDescription: localizedStringSchema,
    image_url: { type: "string", nullable: true },
    boothPrice: { type: "number" },
    deadline: localizedStringSchema,
    tags: localizedStringArraySchema,
    remainingSeats: { type: "number" },
    totalSeats: { type: "number" },
    created_at: { type: "string" },
  },
};

const eventInputSchema = {
  type: "object",
  properties: {
    title: localizedStringSchema,
    date: localizedStringSchema,
    location: localizedStringSchema,
    shortDescription: localizedStringSchema,
    longDescription: localizedStringSchema,
    image_url: { type: "string" },
    boothPrice: { type: "number" },
    deadline: localizedStringSchema,
    tags: localizedStringArraySchema,
    remainingSeats: { type: "number" },
    totalSeats: { type: "number" }
  },
};

export default async function eventRoutes(fastify: FastifyInstance) {
  const eventService = new EventService(fastify.db);
  const eventController = new EventController(eventService);

  // Public routes
  fastify.get(
    "/",
    {
      schema: {
        tags: ["Events"],
        summary: "List all events",
        description: "Public endpoint to retrieve all events",
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: {
                type: "array",
                items: eventResponseSchema,
              },
            },
          },
        },
      },
    },
    eventController.findAll.bind(eventController)
  );

  fastify.get(
    "/:id",
    {
      schema: {
        tags: ["Events"],
        summary: "Get event by ID",
        description: "Public endpoint to retrieve a single event",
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
              data: eventResponseSchema,
            },
          },
        },
      },
    },
    eventController.findById.bind(eventController)
  );

  // Admin-only routes
  fastify.post(
    "/",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Events"],
        summary: "Create event (Admin)",
        security: [{ bearerAuth: [] }],
        body: {
          ...eventInputSchema,
          required: ["title", "date", "location", "shortDescription", "longDescription", "deadline", "tags"]
        },
        response: {
          201: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: eventResponseSchema,
            },
          },
        },
      },
    },
    eventController.create.bind(eventController) as any
  );

  fastify.put(
    "/:id",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Events"],
        summary: "Update event (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        body: eventInputSchema,
      },
    },
    eventController.update.bind(eventController) as any
  );

  fastify.delete(
    "/:id",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Events"],
        summary: "Delete event (Admin)",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
      },
    },
    eventController.delete.bind(eventController) as any
  );
}
