import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { InventoryService } from "../../services/inventory.service.js";
import {
  inventoryQuerySchema,
  createInventorySchema,
  updateInventorySchema,
  bulkCreateInventorySchema,
  bulkUpdateInventorySchema,
} from "../../schemas/inventory.schema.js";
import { idParam } from "../../schemas/common.schema.js";

export default async function inventoryRoutes(fastify: FastifyInstance) {
  const service = new InventoryService(fastify.prisma);

  // GET /inventory
  fastify.get("/inventory", async (request: FastifyRequest, reply: FastifyReply) => {
    const query = inventoryQuerySchema.parse(request.query);
    const result = await service.list(query);

    return reply.send({
      data: result.items,
      meta: {
        requestId: request.id,
        pagination: { page: result.page, limit: result.limit, total: result.total },
      },
    });
  });

  // GET /inventory/:id
  fastify.get("/inventory/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = idParam.parse(request.params);
    const item = await service.getById(id);

    return reply.send({
      data: item,
      meta: { requestId: request.id },
    });
  });

  // POST /inventory
  fastify.post("/inventory", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["inventory:write"]);
    const data = createInventorySchema.parse(request.body);
    const item = await service.create(data);

    fastify.io.emit("inventory:add", item);

    return reply.status(201).send({
      data: item,
      meta: { requestId: request.id },
    });
  });

  // POST /inventory/bulk
  fastify.post("/inventory/bulk", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["inventory:write"]);
    const { items } = bulkCreateInventorySchema.parse(request.body);
    const result = await service.bulkCreate(items);

    return reply.status(201).send({
      data: result,
      meta: { requestId: request.id },
    });
  });

  // PATCH /inventory/:id
  fastify.patch("/inventory/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["inventory:write"]);
    const { id } = idParam.parse(request.params);
    const data = updateInventorySchema.parse(request.body);
    const item = await service.update(id, data);

    fastify.io.emit("inventory:update", item);

    return reply.send({
      data: item,
      meta: { requestId: request.id },
    });
  });

  // PATCH /inventory/bulk
  fastify.patch("/inventory/bulk", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["inventory:write"]);
    const { ids, data } = bulkUpdateInventorySchema.parse(request.body);
    const result = await service.bulkUpdate(ids, data);

    return reply.send({
      data: result,
      meta: { requestId: request.id },
    });
  });

  // DELETE /inventory/:id
  fastify.delete("/inventory/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["inventory:write"]);
    const { id } = idParam.parse(request.params);
    await service.delete(id);

    fastify.io.emit("inventory:remove", id);

    return reply.send({
      data: { success: true },
      meta: { requestId: request.id },
    });
  });
}
