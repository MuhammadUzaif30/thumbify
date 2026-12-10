# syntax=docker/dockerfile:1

# Debian (glibc) base so bcrypt's prebuilt native binary works on x64 and arm64.
ARG NODE_IMAGE=node:24-bookworm-slim

# Production dependencies only
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Compile TypeScript -> dist/
FROM ${NODE_IMAGE} AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime image
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

COPY --chown=node:node package.json ./
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist

# Generated thumbnails are written here; mount a volume on it to keep them.
RUN mkdir -p /app/images && chown node:node /app/images

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

# node runs as PID 1 and handles SIGTERM itself (graceful shutdown in server.ts)
CMD ["node", "dist/server.js"]
