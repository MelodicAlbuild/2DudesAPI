import { z } from "zod/v4";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { AggregatorService } from "../../services/aggregator.service.js";
import { gameEnum } from "../../schemas/common.schema.js";
import type { Game } from "../../types/index.js";

const lookupQuery = z.object({
  game: gameEnum,
  code: z.string().min(1),
});

const syncBody = z.object({
  game: gameEnum,
  setCode: z.string().min(1),
  cardNumber: z.string().min(1),
});

const bulkSyncBody = z.object({
  items: z.array(
    z.object({
      game: gameEnum,
      setCode: z.string().min(1),
      cardNumber: z.string().min(1),
    })
  ).min(1).max(100),
});

export default async function aggregatorRoutes(fastify: FastifyInstance) {
  const service = new AggregatorService(fastify.prisma);

  // GET /aggregator/lookup — fetch from external API only
  fastify.get("/aggregator/lookup", async (request: FastifyRequest, reply: FastifyReply) => {
    const { game, code } = lookupQuery.parse(request.query);

    // Split code on last hyphen
    const lastDash = code.lastIndexOf("-");
    if (lastDash === -1) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "Code must be in format SET-NUMBER (e.g. SV05-123)",
        },
        meta: { requestId: request.id },
      });
    }

    const setCode = code.substring(0, lastDash);
    const cardNumber = code.substring(lastDash + 1);

    const card = await service.lookup(game as Game, setCode, cardNumber);
    if (!card) {
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "Card not found in external API" },
        meta: { requestId: request.id },
      });
    }

    return reply.send({
      data: card,
      meta: { requestId: request.id },
    });
  });

  // POST /aggregator/sync — fetch + upsert into DB
  fastify.post("/aggregator/sync", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["cards:write"]);
    const data = syncBody.parse(request.body);

    const card = await service.sync(data.game as Game, data.setCode, data.cardNumber);
    if (!card) {
      return reply.status(404).send({
        error: { code: "NOT_FOUND", message: "Card not found in external API" },
        meta: { requestId: request.id },
      });
    }

    return reply.status(201).send({
      data: card,
      meta: { requestId: request.id },
    });
  });

  // POST /aggregator/bulk-sync — bulk fetch + upsert
  fastify.post("/aggregator/bulk-sync", async (request: FastifyRequest, reply: FastifyReply) => {
    await fastify.authenticate(request, reply, ["cards:write"]);
    const { items } = bulkSyncBody.parse(request.body);

    const result = await service.bulkSync(items as { game: Game; setCode: string; cardNumber: string }[]);

    return reply.send({
      data: result,
      meta: { requestId: request.id },
    });
  });
}
