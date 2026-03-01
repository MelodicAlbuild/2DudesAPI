import { z } from "zod/v4";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { LocationService } from "../../services/location.service.js";
import { idParam, paginationQuery } from "../../schemas/common.schema.js";

const createLocationSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

const updateLocationSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

export default async function locationRoutes(fastify: FastifyInstance) {
  const service = new LocationService(fastify.prisma);

  // GET /locations
  fastify.get("/locations", async (request: FastifyRequest, reply: FastifyReply) => {
    const locations = await service.list();

    return reply.send({
      data: locations,
      meta: { requestId: request.id },
    });
  });

  // POST /locations
  fastify.post("/locations", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["locations:write"]);
    const data = createLocationSchema.parse(request.body);
    const location = await service.create(data);

    return reply.status(201).send({
      data: location,
      meta: { requestId: request.id },
    });
  });

  // PATCH /locations/:id
  fastify.patch("/locations/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["locations:write"]);
    const { id } = idParam.parse(request.params);
    const data = updateLocationSchema.parse(request.body);
    const location = await service.update(id, data);

    return reply.send({
      data: location,
      meta: { requestId: request.id },
    });
  });

  // GET /locations/:id/inventory
  fastify.get("/locations/:id/inventory", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = idParam.parse(request.params);
    const query = paginationQuery.parse(request.query);
    const result = await service.getInventory(id, query.page, query.limit);

    return reply.send({
      data: result.items,
      meta: {
        requestId: request.id,
        pagination: { page: result.page, limit: result.limit, total: result.total },
      },
    });
  });
}
