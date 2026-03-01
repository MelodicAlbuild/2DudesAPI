import Fastify from "fastify";
import { env } from "./config/env.js";

// Plugins
import prismaPlugin from "./plugins/prisma.js";
import corsPlugin from "./plugins/cors.js";
import swaggerPlugin from "./plugins/swagger.js";
import errorHandlerPlugin from "./plugins/error-handler.js";
import authPlugin from "./plugins/auth.js";
import socketPlugin from "./plugins/socket.js";

// Routes
import healthRoutes from "./routes/v1/health.js";
import cardRoutes from "./routes/v1/cards.js";
import inventoryRoutes from "./routes/v1/inventory.js";
import salesRoutes from "./routes/v1/sales.js";
import aggregatorRoutes from "./routes/v1/aggregator.js";
import locationRoutes from "./routes/v1/locations.js";
import collectionRoutes from "./routes/v1/collections.js";
import purchaseRoutes from "./routes/v1/purchases.js";
import adminRoutes from "./routes/v1/admin.js";

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
    },
    genReqId: () => crypto.randomUUID(),
  });

  // Register plugins
  await app.register(corsPlugin);
  await app.register(swaggerPlugin);
  await app.register(errorHandlerPlugin);
  await app.register(prismaPlugin);
  await app.register(authPlugin);
  await app.register(socketPlugin);

  // Register routes
  await app.register(healthRoutes, { prefix: "/api/v1" });
  await app.register(cardRoutes, { prefix: "/api/v1" });
  await app.register(inventoryRoutes, { prefix: "/api/v1" });
  await app.register(salesRoutes, { prefix: "/api/v1" });
  await app.register(aggregatorRoutes, { prefix: "/api/v1" });
  await app.register(locationRoutes, { prefix: "/api/v1" });
  await app.register(collectionRoutes, { prefix: "/api/v1" });
  await app.register(purchaseRoutes, { prefix: "/api/v1" });
  await app.register(adminRoutes, { prefix: "/api/v1" });

  return app;
}
