# Bygger Avtryck-demon som en fristående Next.js-server.
FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=8080 HOSTNAME=0.0.0.0
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
# Intervjuverktyget sparar i /data (Fly-volym, ägs av root vid montering).
# Katalogen lämnas över till node, sedan körs servern som node.
RUN apk add --no-cache su-exec && mkdir -p /data
EXPOSE 8080
CMD ["sh", "-c", "chown node:node /data && exec su-exec node node server.js"]
