import type { PrismaClient } from "../generated/prisma/client.js";

export class CollectionService {
  constructor(private prisma: InstanceType<typeof PrismaClient>) {}

  async list() {
    return this.prisma.collection.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { entries: true } } },
    });
  }

  async getById(id: string) {
    return this.prisma.collection.findUniqueOrThrow({
      where: { id },
      include: {
        entries: {
          include: { card: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  async create(data: { name: string; description?: string }) {
    return this.prisma.collection.create({ data });
  }

  async addEntry(collectionId: string, cardId: string, quantity = 1) {
    return this.prisma.collectionEntry.upsert({
      where: {
        collectionId_cardId: { collectionId, cardId },
      },
      update: { quantity: { increment: quantity } },
      create: { collectionId, cardId, quantity },
      include: { card: true },
    });
  }

  async removeEntry(collectionId: string, cardId: string) {
    await this.prisma.collectionEntry.delete({
      where: {
        collectionId_cardId: { collectionId, cardId },
      },
    });
  }
}
