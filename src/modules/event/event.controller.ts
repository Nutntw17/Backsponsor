import { FastifyRequest, FastifyReply } from "fastify";
import { EventService, CreateEventInput, UpdateEventInput } from "./event.service";
import { success, error } from "../../utils/response";

export class EventController {
  constructor(private eventService: EventService) {}

  async findAll(request: FastifyRequest, reply: FastifyReply) {
    try {
      const events = await this.eventService.findAll();
      return reply.send(success("Events retrieved successfully", events));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve events"));
    }
  }

  async findById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      if (isNaN(id)) {
        return reply.status(400).send(error("Invalid event ID"));
      }

      const event = await this.eventService.findById(id);
      if (!event) {
        return reply.status(404).send(error("Event not found"));
      }

      return reply.send(success("Event retrieved successfully", event));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve event"));
    }
  }

  async create(
    request: FastifyRequest<{ Body: CreateEventInput }>,
    reply: FastifyReply
  ) {
    try {
      const { title, date, location, shortDescription, longDescription, deadline, tags } = request.body;

      if (!title || !date || !location || !shortDescription || !longDescription || !deadline || !tags) {
        return reply
          .status(400)
          .send(error("Title, date, location, shortDescription, longDescription, deadline, and tags are required"));
      }

      const event = await this.eventService.create(request.body);

      return reply
        .status(201)
        .send(success("Event created successfully", event));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to create event"));
    }
  }

  async update(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateEventInput;
    }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      if (isNaN(id)) {
        return reply.status(400).send(error("Invalid event ID"));
      }

      const event = await this.eventService.update(id, request.body);
      if (!event) {
        return reply.status(404).send(error("Event not found"));
      }

      return reply.send(success("Event updated successfully", event));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to update event"));
    }
  }

  async delete(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const id = parseInt(request.params.id, 10);
      if (isNaN(id)) {
        return reply.status(400).send(error("Invalid event ID"));
      }

      const deleted = await this.eventService.delete(id);
      if (!deleted) {
        return reply.status(404).send(error("Event not found"));
      }

      return reply.send(success("Event deleted successfully"));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to delete event"));
    }
  }
}
