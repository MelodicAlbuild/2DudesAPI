import fp from "fastify-plugin";
import { Server as SocketIOServer } from "socket.io";
import type { FastifyInstance } from "fastify";
import { env } from "../config/env.js";

export default fp(async function socketPlugin(fastify: FastifyInstance) {
  const origins = env.CORS_ORIGINS.split(",").map((s) => s.trim());

  const io = new SocketIOServer(fastify.server, {
    path: "/socket.io",
    cors: {
      origin: origins,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    fastify.log.info(`[Socket.io] Client connected: ${socket.id}`);
    socket.on("disconnect", () => {
      fastify.log.info(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  fastify.decorate("io", io);

  fastify.addHook("onClose", async () => {
    io.close();
  });
});
