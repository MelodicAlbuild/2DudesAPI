import type { PrismaClient } from "../generated/prisma/client.js";
import type { CardQuery, CreateCardInput, UpdateCardInput } from "../schemas/card.schema.js";

export class CardService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list(query: CardQuery) {
    const { page, limit, game, q, set, rarity, sort, order } = query;

    const where: Record<string, unknown> = {};
    if (game) where.game = game;
    if (set) where.setCode = set;
    if (rarity) where.rarity = rarity;
    if (q) where.name = { contains: q, mode: "insensitive" };

    const orderBy: Record<string, string> = { [sort]: order };

    const [cards, total] = await Promise.all([
      this.prisma.card.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.card.count({ where }),
    ]);

    return { cards, total, page, limit };
  }

  async getById(id: string) {
    return this.prisma.card.findUniqueOrThrow({
      where: { id },
      include: {
        inventory: {
          select: {
            id: true,
            status: true,
            condition: true,
            isFoil: true,
            listedPrice: true,
          },
        },
      },
    });
  }

  async create(data: CreateCardInput) {
    return this.prisma.card.upsert({
      where: {
        game_setCode_cardNumber: {
          game: data.game,
          setCode: data.setCode,
          cardNumber: data.cardNumber,
        },
      },
      update: {
        name: data.name,
        imageUrl: data.imageUrl,
        marketPrice: data.marketPrice,
        rarity: data.rarity,
      },
      create: data,
    });
  }

  async update(id: string, data: UpdateCardInput) {
    return this.prisma.card.update({
      where: { id },
      data,
    });
  }

  async bulkUpsert(cards: CreateCardInput[]) {
    const results = await Promise.all(cards.map((card) => this.create(card)));
    return { count: results.length, cards: results };
  }

  async getPriceHistory(cardId: string, limit = 90) {
    return this.prisma.priceHistory.findMany({
      where: { cardId },
      orderBy: { recordedAt: "desc" },
      take: limit,
    });
  }
}
