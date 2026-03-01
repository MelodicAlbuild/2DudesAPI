import type { PrismaClient } from "../generated/prisma/client.js";
import type { Server as SocketIOServer } from "socket.io";

declare module "fastify" {
  interface FastifyInstance {
    prisma: InstanceType<typeof PrismaClient>;
    io: SocketIOServer;
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
      permissions: string[]
    ) => Promise<void>;
  }
}
