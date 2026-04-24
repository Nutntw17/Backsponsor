import { FastifyReply, FastifyRequest } from "fastify";
import { SiteService } from "./site.service";
import { success, error } from "../../utils/response";

const KEY_REGEX = /^[a-z0-9_]{1,100}$/i;

export class SiteController {
  constructor(private siteService: SiteService) {}

  async getPublic(
    _request: FastifyRequest,
    reply: FastifyReply
  ) {
    try {
      const data = await this.siteService.getPublicMap();
      return reply.send(success("Site content loaded", data));
    } catch (err) {
      _request.log.error(err);
      return reply.status(500).send(error("Failed to load site content"));
    }
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    try {
      const rows = await this.siteService.getAll();
      return reply.send(success("Site settings retrieved", rows));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to load site settings"));
    }
  }

  async upsert(
    request: FastifyRequest<{
      Params: { key: string };
      Body: { value: Record<string, unknown> };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { key } = request.params;
      if (!KEY_REGEX.test(key)) {
        return reply
          .status(400)
          .send(error("Invalid key: use letters, numbers, underscore (max 100)"));
      }
      const { value } = request.body;
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return reply.status(400).send(error("Body must be { value: { ... } }"));
      }
      const row = await this.siteService.upsert(key, value);
      return reply.send(success("Site setting saved", row));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Failed to save site setting"));
    }
  }
}
