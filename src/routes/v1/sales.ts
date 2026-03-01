import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { SaleService } from "../../services/sale.service.js";
import {
  saleQuerySchema,
  createSaleSchema,
  bulkSaleSchema,
  saleSummaryQuery,
} from "../../schemas/sale.schema.js";

export default async function salesRoutes(fastify: FastifyInstance) {
  const service = new SaleService(fastify.prisma);

  // GET /sales
  fastify.get("/sales", async (request: FastifyRequest, reply: FastifyReply) => {
    const query = saleQuerySchema.parse(request.query);
    const result = await service.list(query);

    return reply.send({
      data: result.sales,
      meta: {
        requestId: request.id,
        pagination: { page: result.page, limit: result.limit, total: result.total },
      },
    });
  });

  // GET /sales/summary
  fastify.get("/sales/summary", async (request: FastifyRequest, reply: FastifyReply) => {
    const query = saleSummaryQuery.parse(request.query);
    const summary = await service.summary(query);

    return reply.send({
      data: summary,
      meta: { requestId: request.id },
    });
  });

  // POST /sales
  fastify.post("/sales", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["sales:write"]);
    const data = createSaleSchema.parse(request.body);
    const { sale, inventory } = await service.create(data);

    fastify.io.emit("inventory:update", inventory);

    return reply.status(201).send({
      data: sale,
      meta: { requestId: request.id },
    });
  });

  // POST /sales/bulk
  fastify.post("/sales/bulk", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["sales:write"]);
    const { sales } = bulkSaleSchema.parse(request.body);
    const result = await service.bulkCreate(sales);

    return reply.status(201).send({
      data: result,
      meta: { requestId: request.id },
    });
  });
}
