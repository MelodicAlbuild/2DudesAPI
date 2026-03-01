import type { PrismaClient } from "../generated/prisma/client.js";
import type { CreateSaleInput, SaleQuery } from "../schemas/sale.schema.js";

export class SaleService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list(query: SaleQuery) {
    const { page, limit, from, to, channel, today } = query;

    const where: Record<string, unknown> = {};
    if (channel) where.channel = channel;

    if (today) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      where.soldAt = { gte: startOfDay };
    } else if (from || to) {
      const soldAt: Record<string, Date> = {};
      if (from) soldAt.gte = from;
      if (to) soldAt.lte = to;
      where.soldAt = soldAt;
    }

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        include: { inventory: { include: { card: true } } },
        orderBy: { soldAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales, total, page, limit };
  }

  async create(data: CreateSaleInput) {
    const [sale, inventory] = await this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          inventoryId: data.inventoryId,
          soldPrice: data.soldPrice,
          channel: data.channel,
        },
        include: { inventory: { include: { card: true } } },
      });

      const inventory = await tx.inventory.update({
        where: { id: data.inventoryId },
        data: { status: "sold" },
        include: { card: true },
      });

      return [sale, inventory] as const;
    });

    return { sale, inventory };
  }

  async bulkCreate(sales: CreateSaleInput[]) {
    const results = await Promise.all(sales.map((s) => this.create(s)));
    return {
      count: results.length,
      sales: results.map((r) => r.sale),
    };
  }

  async summary(query: { from?: Date; to?: Date; groupBy: string }) {
    const where: Record<string, unknown> = {};
    if (query.from || query.to) {
      const soldAt: Record<string, Date> = {};
      if (query.from) soldAt.gte = query.from;
      if (query.to) soldAt.lte = query.to;
      where.soldAt = soldAt;
    }

    const sales = await this.prisma.sale.findMany({
      where,
      include: { inventory: { include: { card: true, purchase: true } } },
      orderBy: { soldAt: "desc" },
    });

    const totalRevenue = sales.reduce((sum, s) => sum + Number(s.soldPrice), 0);
    const totalCost = sales.reduce((sum, s) => {
      const cost = s.inventory.purchase ? Number(s.inventory.purchase.price) : 0;
      return sum + cost;
    }, 0);

    return {
      totalSales: sales.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      totalProfit: Math.round((totalRevenue - totalCost) * 100) / 100,
    };
  }
}
