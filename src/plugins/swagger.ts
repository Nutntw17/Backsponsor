import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

async function swaggerPlugin(fastify: FastifyInstance) {
  await fastify.register(swagger, {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Event Management API",
        description:
          "Production-ready backend API for event management with authentication, registrations, replies, and file uploads.",
        version: "1.0.0",
        contact: {
          name: "API Support",
          email: "support@eventmanagement.com",
        },
      },
      servers: [
        {
          url: `http://${process.env.HOST || "localhost"}:${process.env.PORT || 3000}`,
          description: "Development server",
        },
      ],
      tags: [
        { name: "Auth", description: "Authentication endpoints" },
        { name: "Events", description: "Event management endpoints" },
        {
          name: "Registrations",
          description: "Event registration endpoints",
        },
        { name: "Replies", description: "Admin reply endpoints" },
        { name: "Upload", description: "File upload endpoints" },
        {
          name: "Site",
          description: "Public site copy and admin CMS blocks for the frontend",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
    },
  });
}

export default fp(swaggerPlugin, { name: "swagger" });
