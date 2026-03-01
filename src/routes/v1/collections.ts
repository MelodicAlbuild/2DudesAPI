import { z } from "zod/v4";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { CollectionService } from "../../services/collection.service.js";
import { idParam } from "../../schemas/common.schema.js";

const createCollectionSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

const addEntrySchema = z.object({
  cardId: z.string().uuid(),
  quantity: z.number().int().min(1).default(1),
});

export default async function collectionRoutes(fastify: FastifyInstance) {
  const service = new CollectionService(fastify.prisma);

  // GET /collections
  fastify.get("/collections", async (request: FastifyRequest, reply: FastifyReply) => {
    const collections = await service.list();

    return reply.send({
      data: collections,
      meta: { requestId: request.id },
    });
  });

  // GET /collections/:id
  fastify.get("/collections/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = idParam.parse(request.params);
    const collection = await service.getById(id);

    return reply.send({
      data: collection,
      meta: { requestId: request.id },
    });
  });

  // POST /collections
  fastify.post("/collections", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["collections:write"]);
    const data = createCollectionSchema.parse(request.body);
    const collection = await service.create(data);

    return reply.status(201).send({
      data: collection,
      meta: { requestId: request.id },
    });
  });

  // POST /collections/:id/entries
  fastify.post("/collections/:id/entries", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["collections:write"]);
    const { id } = idParam.parse(request.params);
    const { cardId, quantity } = addEntrySchema.parse(request.body);
    const entry = await service.addEntry(id, cardId, quantity);

    return reply.status(201).send({
      data: entry,
      meta: { requestId: request.id },
    });
  });

  // DELETE /collections/:id/entries/:cardId
  fastify.delete("/collections/:id/entries/:cardId", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["collections:write"]);
    const params = (request.params as { id: string; cardId: string });
    await service.removeEntry(params.id, params.cardId);

    return reply.send({
      data: { success: true },
      meta: { requestId: request.id },
    });
  });
}
