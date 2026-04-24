import { FastifyRequest, FastifyReply } from "fastify";
import { AuthService } from "./auth.service";
import { success, error } from "../../utils/response";

interface LoginBody {
  email: string;
  password: string;
}

interface ChangePasswordBody {
  current_password: string;
  new_password: string;
}

export class AuthController {
  constructor(private authService: AuthService) {}

  async login(
    request: FastifyRequest<{ Body: LoginBody }>,
    reply: FastifyReply
  ) {
    try {
      const { email, password } = request.body;

      if (!email || !password) {
        return reply.status(400).send(error("Email and password are required"));
      }

      const user = await this.authService.login(email, password);

      if (!user) {
        return reply.status(401).send(error("Invalid email or password"));
      }

      const token = request.server.jwt.sign({
        id: user.id,
        email: user.email,
      });

      return reply.send(
        success("Login successful", {
          token,
          user: { id: user.id, email: user.email },
        })
      );
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Internal server error"));
    }
  }

  async changePassword(
    request: FastifyRequest<{ Body: ChangePasswordBody }>,
    reply: FastifyReply
  ) {
    try {
      const { current_password, new_password } = request.body;
      if (!current_password || !new_password) {
        return reply
          .status(400)
          .send(error("current_password and new_password are required"));
      }
      if (new_password.length < 6) {
        return reply
          .status(400)
          .send(error("new_password must be at least 6 characters"));
      }

      const userId = request.user.id;
      const changed = await this.authService.changePassword(
        userId,
        current_password,
        new_password
      );
      if (!changed) {
        return reply
          .status(400)
          .send(error("Current password is invalid or user not found"));
      }
      return reply.send(success("Password changed successfully"));
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send(error("Internal server error"));
    }
  }
}
