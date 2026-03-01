import type { PrismaClient } from "../generated/prisma/client.js";

export class LocationService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list() {
    return this.prisma.location.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { inventory: true } } },
    });
  }

  async create(data: { name: string; description?: string }) {
    return this.prisma.location.create({ data });
  }

  async update(id: string, data: { name?: string; description?: string }) {
    return this.prisma.location.update({ where: { id }, data });
  }

  async getInventory(id: string, page = 1, limit = 50) {
    const [items, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where: { locationId: id },
        include: { card: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inventory.count({ where: { locationId: id } }),
    ]);

    return { items, total, page, limit };
  }
}
