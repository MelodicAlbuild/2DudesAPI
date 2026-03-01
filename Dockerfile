FROM node:22-slim AS base

RUN corepack enable && corepack prepare pnpm@10 --activate
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source and generate Prisma client
COPY prisma ./prisma/
COPY prisma.config.ts ./
RUN pnpm db:generate

COPY tsconfig.json ./
COPY src ./src/

# Build
RUN pnpm build

# Production image
FROM node:22-slim AS production

RUN corepack enable && corepack prepare pnpm@10 --activate
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=base /app/dist ./dist/
COPY --from=base /app/src/generated ./dist/generated/
COPY --from=base /app/prisma ./prisma/
COPY --from=base /app/prisma.config.ts ./

ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "dist/server.js"]
