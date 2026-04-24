import { FastifyRequest, FastifyReply } from "fastify";
import {
  RegistrationService,
  CreateRegistrationInput,
} from "./registration.service";
import { success, error } from "../../utils/response";

export class RegistrationController {
  constructor(private registrationService: RegistrationService) {}

  async create(
    request: FastifyRequest<{ Body: CreateRegistrationInput }>,
    reply: FastifyReply
  ) {
    try {
      const { event_id, name, email, phone, message } = request.body;

      if (!event_id || !name || !email || !phone) {
        return reply
          .status(400)
          .send(error("event_id, name, email, and phone are required"));
      }

      const registration = await this.registrationService.create({
        event_id,
        name,
        email,
        phone,
        message,
      });

      return reply
        .status(201)
        .send(success("Registration submitted successfully", registration));
    } catch (err: any) {
      if (err.message === "Event not found") {
        return reply.status(404).send(error("Event not found"));
      }
      request.log.error(err);
      return reply.status(500).send(error("Failed to submit registration"));
    }
  }

  async findAll(
    request: FastifyRequest<{
      Querystring: {
        status?: "pending" | "contacted";
        event_id?: string;
        q?: string;
        limit?: string;
        offset?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { status, event_id, q, limit: limitQ, offset: offsetQ } =
        request.query;
      let eventId: number | undefined;
      if (event_id !== undefined && event_id !== "") {
        eventId = parseInt(event_id, 10);
        if (isNaN(eventId)) {
          return reply.status(400).send(error("Invalid event_id"));
        }
      }
      const limit = Math.min(
        300,
        Math.max(1, parseInt(limitQ || "50", 10) || 50)
      );
      const offset = Math.max(0, parseInt(offsetQ || "0", 10) || 0);

      const result = await this.registrationService.findAll({
        status,
        eventId,
        q,
        limit,
        offset,
      });
      return reply.send(
        success("Registrations retrieved successfully", {
          rows: result.rows,
          total: result.total,
          limit,
          offset,
        })
      );
    } catch (err) {
      request.log.error(err);
      return reply
        .status(500)
        .send(error("Failed to retrieve registrations"));
    }
  }

  async findById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      if (isNaN(id)) {
        return reply.status(400).send(error("Invalid registration ID"));
      }
      const registration =
        await this.registrationService.findByIdWithEvent(id);
      if (!registration) {
        return reply.status(404).send(error("Registration not found"));
      }
      return reply.send(
        success("Registration retrieved successfully", registration)
      );
    } catch (err) {
      request.log.error(err);
      return reply
        .status(500)
        .send(error("Failed to retrieve registration"));
    }
  }

  async summary(request: FastifyRequest, reply: FastifyReply) {
    try {
      const stats = await this.registrationService.getStats();
      return reply.send(success("Registration summary retrieved", stats));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve summary"));
    }
  }

  async lookupPublic(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { email?: string };
    }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      const email = request.query.email?.trim();
      if (isNaN(id) || !email) {
        return reply
          .status(400)
          .send(error("Valid id and email query parameter are required"));
      }
      const result = await this.registrationService.findPublicLookup(
        id,
        email
      );
      if (!result) {
        return reply.status(404).send(error("Registration not found"));
      }
      return reply.send(success("Messages retrieved", result));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve messages"));
    }
  }

  async findByEventId(
    request: FastifyRequest<{ Params: { eventId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const eventId = parseInt(request.params.eventId, 10);
      if (isNaN(eventId)) {
        return reply.status(400).send(error("Invalid event ID"));
      }

      const registrations =
        await this.registrationService.findByEventId(eventId);
      return reply.send(
        success("Registrations retrieved successfully", registrations)
      );
    } catch (err) {
      request.log.error(err);
      return reply
        .status(500)
        .send(error("Failed to retrieve registrations"));
    }
  }

  async updateStatus(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { status: "pending" | "contacted" };
    }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      if (isNaN(id)) {
        return reply.status(400).send(error("Invalid registration ID"));
      }

      const { status } = request.body;
      if (!status || !["pending", "contacted"].includes(status)) {
        return reply
          .status(400)
          .send(error("Status must be 'pending' or 'contacted'"));
      }

      const registration = await this.registrationService.updateStatus(
        id,
        status
      );
      if (!registration) {
        return reply.status(404).send(error("Registration not found"));
      }

      return reply.send(
        success("Registration status updated", registration)
      );
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to update status"));
    }
  }
}
