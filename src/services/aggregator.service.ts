import type { PrismaClient } from "../generated/prisma/client.js";
import { fetchCard } from "../fetchers/index.js";
import type { Game } from "../types/index.js";

export class AggregatorService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async lookup(game: Game, setCode: string, cardNumber: string) {
    const card = await fetchCard(game, setCode, cardNumber);
    if (!card) return null;
    return card;
  }

  async sync(game: Game, setCode: string, cardNumber: string) {
    const fetched = await fetchCard(game, setCode, cardNumber);
    if (!fetched) return null;

    const card = await this.prisma.card.upsert({
      where: {
        game_setCode_cardNumber: {
          game: fetched.game,
          setCode: fetched.setCode,
          cardNumber: fetched.cardNumber,
        },
      },
      update: {
        name: fetched.name,
        imageUrl: fetched.imageUrl,
        marketPrice: fetched.marketPrice,
        rarity: fetched.rarity,
      },
      create: fetched,
    });

    // Record price history if we got a market price
    if (fetched.marketPrice !== null) {
      await this.prisma.priceHistory.create({
        data: {
          cardId: card.id,
          price: fetched.marketPrice,
          source: "market",
        },
      });
    }

    return card;
  }

  async bulkSync(
    items: { game: Game; setCode: string; cardNumber: string }[]
  ) {
    const results = await Promise.allSettled(
      items.map((item) => this.sync(item.game, item.setCode, item.cardNumber))
    );

    const succeeded = results.filter(
      (r): r is PromiseFulfilledResult<NonNullable<Awaited<ReturnType<typeof this.sync>>>> =>
        r.status === "fulfilled" && r.value !== null
    );
    const failed = results.filter(
      (r) => r.status === "rejected" || (r.status === "fulfilled" && r.value === null)
    );

    return {
      total: items.length,
      succeeded: succeeded.length,
      failed: failed.length,
      cards: succeeded.map((r) => r.value),
    };
  }
}
