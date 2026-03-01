import type { PrismaClient } from "../generated/prisma/client.js";

export interface CreatePurchaseInput {
  inventoryId: string;
  price: number;
  source?: string;
  vendor?: string;
  purchasedAt?: Date;
  notes?: string;
}

export class PurchaseService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list(query: { source?: string; vendor?: string; page?: number; limit?: number }) {
    const { source, vendor, page = 1, limit = 50 } = query;

    const where: Record<string, unknown> = {};
    if (source) where.source = source;
    if (vendor) where.vendor = { contains: vendor, mode: "insensitive" };

    const [purchases, total] = await Promise.all([
      this.prisma.purchase.findMany({
        where,
        include: { inventory: { include: { card: true } } },
        orderBy: { purchasedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.purchase.count({ where }),
    ]);

    return { purchases, total, page, limit };
  }

  async create(data: CreatePurchaseInput) {
    return this.prisma.purchase.create({
      data,
      include: { inventory: { include: { card: true } } },
    });
  }

  async summary() {
    const purchases = await this.prisma.purchase.findMany({
      include: { inventory: { include: { card: true } } },
    });

    const totalSpent = purchases.reduce((sum, p) => sum + Number(p.price), 0);
    const bySource = purchases.reduce(
      (acc, p) => {
        const src = p.source || "unknown";
        acc[src] = (acc[src] || 0) + Number(p.price);
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      totalPurchases: purchases.length,
      totalSpent: Math.round(totalSpent * 100) / 100,
      bySource,
    };
  }
}
