import fp from "fastify-plugin";
import { createHash } from "crypto";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export default fp(async function authPlugin(fastify: FastifyInstance) {
  fastify.decorate(
    "authenticate",
    async function (request: FastifyRequest, reply: FastifyReply, requiredPermissions: string[]) {
      const apiKey = request.headers["x-api-key"] as string | undefined;

      if (!apiKey) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Missing API key" },
          meta: { requestId: request.id },
        });
      }

      const hash = hashKey(apiKey);
      const keyRecord = await fastify.prisma.apiKey.findUnique({ where: { hash } });

      if (!keyRecord) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "Invalid API key" },
          meta: { requestId: request.id },
        });
      }

      if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
        return reply.status(401).send({
          error: { code: "UNAUTHORIZED", message: "API key expired" },
          meta: { requestId: request.id },
        });
      }

      // Check permissions — "admin" has all access
      if (!keyRecord.permissions.includes("admin")) {
        const missing = requiredPermissions.filter(
          (p) => !keyRecord.permissions.includes(p)
        );
        if (missing.length > 0) {
          return reply.status(403).send({
            error: {
              code: "FORBIDDEN",
              message: `Missing permissions: ${missing.join(", ")}`,
            },
            meta: { requestId: request.id },
          });
        }
      }

      // Update last used (fire-and-forget)
      fastify.prisma.apiKey
        .update({ where: { id: keyRecord.id }, data: { lastUsedAt: new Date() } })
        .catch(() => {});

      // Attach key info to request
      (request as unknown as Record<string, unknown>).apiKey = keyRecord;
    }
  );
});
