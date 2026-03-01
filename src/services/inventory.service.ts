import type { PrismaClient } from "../generated/prisma/client.js";
import type {
  InventoryQuery,
  CreateInventoryInput,
  UpdateInventoryInput,
} from "../schemas/inventory.schema.js";

export class InventoryService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list(query: InventoryQuery) {
    const { page, limit, status, game, location, locationId, condition, isFoil, minPrice, maxPrice, q } = query;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (condition) where.condition = condition;
    if (isFoil !== undefined) where.isFoil = isFoil;
    if (location) where.location = location;
    if (locationId) where.locationId = locationId;
    if (game || q) {
      const cardWhere: Record<string, unknown> = {};
      if (game) cardWhere.game = game;
      if (q) cardWhere.name = { contains: q, mode: "insensitive" };
      where.card = cardWhere;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, unknown> = {};
      if (minPrice !== undefined) priceFilter.gte = minPrice;
      if (maxPrice !== undefined) priceFilter.lte = maxPrice;
      where.listedPrice = priceFilter;
    }

    const [items, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        include: { card: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inventory.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getById(id: string) {
    return this.prisma.inventory.findUniqueOrThrow({
      where: { id },
      include: {
        card: true,
        purchase: true,
        grading: true,
        locationRef: true,
      },
    });
  }

  async create(data: CreateInventoryInput) {
    return this.prisma.inventory.create({
      data,
      include: { card: true },
    });
  }

  async bulkCreate(items: CreateInventoryInput[]) {
    const results = await Promise.all(
      items.map((item) =>
        this.prisma.inventory.create({
          data: item,
          include: { card: true },
        })
      )
    );
    return { count: results.length, items: results };
  }

  async update(id: string, data: UpdateInventoryInput) {
    return this.prisma.inventory.update({
      where: { id },
      data,
      include: { card: true },
    });
  }

  async bulkUpdate(ids: string[], data: Record<string, unknown>) {
    const result = await this.prisma.inventory.updateMany({
      where: { id: { in: ids } },
      data,
    });
    return { count: result.count };
  }

  async delete(id: string) {
    await this.prisma.inventory.delete({ where: { id } });
  }
}
