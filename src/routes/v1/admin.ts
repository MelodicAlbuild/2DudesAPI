import { z } from "zod/v4";
import { randomBytes, createHash } from "crypto";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { idParam } from "../../schemas/common.schema.js";

const createKeySchema = z.object({
  name: z.string().min(1),
  permissions: z.array(z.string()).min(1),
  expiresAt: z.coerce.date().optional(),
});

export default async function adminRoutes(fastify: FastifyInstance) {
  // POST /admin/keys — create API key
  fastify.post("/admin/keys", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["admin"]);
    const data = createKeySchema.parse(request.body);

    // Generate key: 2dg_ + 32 random hex chars
    const rawKey = `2dg_${randomBytes(16).toString("hex")}`;
    const prefix = rawKey.substring(0, 12);
    const hash = createHash("sha256").update(rawKey).digest("hex");

    const apiKey = await fastify.prisma.apiKey.create({
      data: {
        name: data.name,
        prefix,
        hash,
        permissions: data.permissions,
        expiresAt: data.expiresAt,
      },
    });

    return reply.status(201).send({
      data: {
        id: apiKey.id,
        name: apiKey.name,
        key: rawKey, // Only shown once!
        prefix: apiKey.prefix,
        permissions: apiKey.permissions,
        expiresAt: apiKey.expiresAt,
        createdAt: apiKey.createdAt,
      },
      meta: { requestId: request.id },
    });
  });

  // GET /admin/keys — list keys (no secrets)
  fastify.get("/admin/keys", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["admin"]);

    const keys = await fastify.prisma.apiKey.findMany({
      select: {
        id: true,
        name: true,
        prefix: true,
        permissions: true,
        lastUsedAt: true,
        expiresAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return reply.send({
      data: keys,
      meta: { requestId: request.id },
    });
  });

  // DELETE /admin/keys/:id — revoke key
  fastify.delete("/admin/keys/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["admin"]);
    const { id } = idParam.parse(request.params);

    await fastify.prisma.apiKey.delete({ where: { id } });

    return reply.send({
      data: { success: true },
      meta: { requestId: request.id },
    });
  });
}
