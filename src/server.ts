import { env } from "./config/env.js";
import { buildApp } from "./app.js";

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    app.log.info(`2 Dudes API running on http://${env.HOST}:${env.PORT}`);
    app.log.info(`Swagger docs at http://${env.HOST}:${env.PORT}/docs`);
  } catch (err) {
    app.log.fatal(err);
    process.exit(1);
  }
}

start();
