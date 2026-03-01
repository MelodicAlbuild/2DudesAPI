import fp from "fastify-plugin";
import cors from "@fastify/cors";
import type { FastifyInstance } from "fastify";
import { env } from "../config/env.js";

export default fp(async function corsPlugin(fastify: FastifyInstance) {
  const origins = env.CORS_ORIGINS.split(",").map((s) => s.trim());

  await fastify.register(cors, {
    origin: origins,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  });
});
