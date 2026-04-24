import { FastifyInstance } from "fastify";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

export default async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify.db);
  const authController = new AuthController(authService);

  fastify.post(
    "/login",
    {
      schema: {
        tags: ["Auth"],
        summary: "Admin login",
        description: "Authenticate admin user and receive JWT token",
        body: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 6 },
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
                  token: { type: "string" },
                  user: {
                    type: "object",
                    properties: {
                      id: { type: "number" },
                      email: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    authController.login.bind(authController)
  );

  fastify.put(
    "/password",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Auth"],
        summary: "Change admin password",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          required: ["current_password", "new_password"],
          properties: {
            current_password: { type: "string", minLength: 6 },
            new_password: { type: "string", minLength: 6 },
          },
        },
      },
    },
    authController.changePassword.bind(authController) as any
  );
}
