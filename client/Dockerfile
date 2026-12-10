# syntax=docker/dockerfile:1

# Build the static client. Production builds call the API on the same domain
# (see src/configs/api.ts), so no API URL is baked in.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Serve it with Caddy (automatic HTTPS). The Caddyfile is mounted at runtime
# from deploy/Caddyfile by docker-compose.yml.
FROM caddy:2-alpine
COPY --from=build /app/dist /srv
