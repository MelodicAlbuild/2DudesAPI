import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { CardService } from "../../services/card.service.js";
import {
  cardQuerySchema,
  createCardSchema,
  updateCardSchema,
  bulkUpsertCardSchema,
} from "../../schemas/card.schema.js";
import { idParam } from "../../schemas/common.schema.js";

export default async function cardRoutes(fastify: FastifyInstance) {
  const service = new CardService(fastify.prisma);

  // GET /cards — search/list
  fastify.get("/cards", async (request: FastifyRequest, reply: FastifyReply) => {
    const query = cardQuerySchema.parse(request.query);
    const result = await service.list(query);

    return reply.send({
      data: result.cards,
      meta: {
        requestId: request.id,
        pagination: { page: result.page, limit: result.limit, total: result.total },
      },
    });
  });

  // GET /cards/:id
  fastify.get("/cards/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = idParam.parse(request.params);
    const card = await service.getById(id);

    return reply.send({
      data: card,
      meta: { requestId: request.id },
    });
  });

  // POST /cards — upsert
  fastify.post("/cards", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["cards:write"]);
    const data = createCardSchema.parse(request.body);
    const card = await service.create(data);

    return reply.status(201).send({
      data: card,
      meta: { requestId: request.id },
    });
  });

  // POST /cards/bulk — bulk upsert
  fastify.post("/cards/bulk", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["cards:write"]);
    const { cards } = bulkUpsertCardSchema.parse(request.body);
    const result = await service.bulkUpsert(cards);

    return reply.status(201).send({
      data: result,
      meta: { requestId: request.id },
    });
  });

  // PATCH /cards/:id
  fastify.patch("/cards/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["cards:write"]);
    const { id } = idParam.parse(request.params);
    const data = updateCardSchema.parse(request.body);
    const card = await service.update(id, data);

    return reply.send({
      data: card,
      meta: { requestId: request.id },
    });
  });

  // GET /cards/:id/price-history
  fastify.get("/cards/:id/price-history", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = idParam.parse(request.params);
    const history = await service.getPriceHistory(id);

    return reply.send({
      data: history,
      meta: { requestId: request.id },
    });
  });
}
