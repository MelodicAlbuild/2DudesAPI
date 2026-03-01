import { z } from "zod/v4";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { PurchaseService } from "../../services/purchase.service.js";
import { paginationQuery } from "../../schemas/common.schema.js";

const purchaseQuerySchema = z.object({
  source: z.string().optional(),
  vendor: z.string().optional(),
}).merge(paginationQuery);

const createPurchaseSchema = z.object({
  inventoryId: z.string().uuid(),
  price: z.number().nonnegative(),
  source: z.string().optional(),
  vendor: z.string().optional(),
  purchasedAt: z.coerce.date().optional(),
  notes: z.string().optional(),
});

export default async function purchaseRoutes(fastify: FastifyInstance) {
  const service = new PurchaseService(fastify.prisma);

  // GET /purchases
  fastify.get("/purchases", async (request: FastifyRequest, reply: FastifyReply) => {
    const query = purchaseQuerySchema.parse(request.query);
    const result = await service.list(query);

    return reply.send({
      data: result.purchases,
      meta: {
        requestId: request.id,
        pagination: { page: result.page, limit: result.limit, total: result.total },
      },
    });
  });

  // POST /purchases
  fastify.post("/purchases", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["purchases:write"]);
    const data = createPurchaseSchema.parse(request.body);
    const purchase = await service.create(data);

    return reply.status(201).send({
      data: purchase,
      meta: { requestId: request.id },
    });
  });

  // GET /purchases/summary
  fastify.get("/purchases/summary", async (request: FastifyRequest, reply: FastifyReply) => {
    const summary = await service.summary();

    return reply.send({
      data: summary,
      meta: { requestId: request.id },
    });
  });
}
