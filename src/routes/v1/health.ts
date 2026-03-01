import type { FastifyInstance } from "fastify";

const startTime = Date.now();

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get("/health", async (_request, reply) => {
    return reply.send({
      data: {
        status: "ok",
        version: "1.0.0",
        uptime: Math.floor((Date.now() - startTime) / 1000),
        timestamp: new Date().toISOString(),
      },
      meta: { requestId: _request.id },
    });
  });
}
