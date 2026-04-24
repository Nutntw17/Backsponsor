import { FastifyRequest, FastifyReply as FastifyReplyType } from "fastify";
import { ReplyService, CreateReplyInput } from "./reply.service";
import { success, error } from "../../utils/response";

export class ReplyController {
  constructor(private replyService: ReplyService) {}

  async create(
    request: FastifyRequest<{ Body: CreateReplyInput }>,
    reply: FastifyReplyType
  ) {
    try {
      const { registration_id, reply: replyText } = request.body;

      if (!registration_id || !replyText) {
        return reply
          .status(400)
          .send(error("registration_id and reply are required"));
      }

      const newReply = await this.replyService.create({
        registration_id,
        reply: replyText,
      });

      return reply
        .status(201)
        .send(success("Reply sent successfully", newReply));
    } catch (err: any) {
      if (err.message === "Registration not found") {
        return reply.status(404).send(error("Registration not found"));
      }
      request.log.error(err);
      return reply.status(500).send(error("Failed to send reply"));
    }
  }

  async findByRegistrationId(
    request: FastifyRequest<{ Params: { registrationId: string } }>,
    reply: FastifyReplyType
  ) {
    try {
      const registrationId = parseInt(request.params.registrationId, 10);
      if (isNaN(registrationId)) {
        return reply.status(400).send(error("Invalid registration ID"));
      }

      const replies =
        await this.replyService.findByRegistrationId(registrationId);
      return reply.send(
        success("Replies retrieved successfully", replies)
      );
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve replies"));
    }
  }

  async findAll(
    request: FastifyRequest<{ Querystring: { limit?: string; offset?: string } }>,
    reply: FastifyReplyType
  ) {
    try {
      const limit = Math.min(
        300,
        Math.max(1, parseInt(request.query.limit || "50", 10) || 50)
      );
      const offset = Math.max(
        0,
        parseInt(request.query.offset || "0", 10) || 0
      );
      const replies = await this.replyService.findAll({ limit, offset });
      return reply.send(success("Replies retrieved successfully", replies));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to retrieve replies"));
    }
  }
}
