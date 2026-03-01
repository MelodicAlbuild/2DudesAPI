import fp from "fastify-plugin";
import type { FastifyInstance, FastifyError, FastifyRequest, FastifyReply } from "fastify";
import { v4 as uuid } from "uuid";

export default fp(async function errorHandlerPlugin(fastify: FastifyInstance) {
  fastify.setErrorHandler(
    (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
      const requestId = (request.headers["x-request-id"] as string) || uuid();

      // Zod / validation errors
      if (error.validation) {
        return reply.status(400).send({
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed",
            details: error.validation,
          },
          meta: { requestId },
        });
      }

      // Prisma known errors
      if ((error as unknown as { code?: string }).code === "P2025") {
        return reply.status(404).send({
          error: {
            code: "NOT_FOUND",
            message: "Resource not found",
          },
          meta: { requestId },
        });
      }

      if ((error as unknown as { code?: string }).code === "P2002") {
        return reply.status(409).send({
          error: {
            code: "CONFLICT",
            message: "Resource already exists",
          },
          meta: { requestId },
        });
      }

      // Status code errors (from httpErrors)
      const statusCode = error.statusCode ?? 500;

      if (statusCode >= 500) {
        request.log.error(error);
      }

      return reply.status(statusCode).send({
        error: {
          code: statusCode >= 500 ? "INTERNAL_ERROR" : error.code || "ERROR",
          message: statusCode >= 500 ? "Internal server error" : error.message,
        },
        meta: { requestId },
      });
    }
  );
});
