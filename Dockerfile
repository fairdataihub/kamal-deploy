# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

# Keep in sync with "packageManager" in package.json
RUN npm install -g pnpm@12.6.0

# Copy only what the install (and its postinstall script) needs
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma/

RUN pnpm install --frozen-lockfile

# Copy source files and build
COPY . .
RUN pnpm prisma:generate && pnpm build

# Migration stage: installs only the Prisma CLI, at the version the app uses
FROM node:22-alpine AS migrator

WORKDIR /migrator

COPY package.json ./app-package.json
RUN npm install --no-audit --no-fund \
  "prisma@$(node -p "require('./app-package.json').devDependencies.prisma")"

# Production stage
FROM node:22-alpine

LABEL maintainer="FAIR Data Innovations Hub <contact@fairdataihub.org>" \
  description="Testing Kamal workflow..."

WORKDIR /app

COPY --from=builder /app/.output ./

# The Prisma CLI, schema, migrations and config, for `prisma migrate deploy`
COPY --from=migrator /migrator/node_modules ./node_modules
COPY prisma ./prisma
COPY prisma.config.ts ./

# Copy our startup script and make it executable
COPY --chmod=755 scripts/start.sh ./scripts/start.sh

USER node

EXPOSE 3000

# Run startup script that runs migrations before starting the app
CMD ["/app/scripts/start.sh"]
