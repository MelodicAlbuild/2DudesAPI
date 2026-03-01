import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";

let prisma: InstanceType<typeof PrismaClient>;

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

if (env.NODE_ENV === "production") {
  prisma = createPrismaClient();
} else {
  const g = globalThis as unknown as { __prisma?: InstanceType<typeof PrismaClient> };
  if (!g.__prisma) {
    g.__prisma = createPrismaClient();
  }
  prisma = g.__prisma;
}

export { prisma };
