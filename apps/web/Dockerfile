# Build on the target OS: Windows pnpm junctions/native dependencies are not portable.
FROM node:24.18.0-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/package.json
COPY packages/api-contract/package.json ./packages/api-contract/package.json
RUN --mount=type=cache,id=gavix-pnpm,target=/pnpm/store pnpm install --frozen-lockfile --ignore-scripts --store-dir=/pnpm/store --network-concurrency=4
COPY apps/web ./apps/web
COPY packages/api-contract ./packages/api-contract
RUN pnpm build

FROM node:24.18.0-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
# Existing Home Server manifests update images without refreshing Compose env.
# The web image must resolve policy requests through the internal API by default.
ENV GAVIX_API_INTERNAL_URL=http://api:8080
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
# Production has a read-only root and a bounded /tmp tmpfs. Keep image cache there.
RUN rm -rf /app/apps/web/.next/cache && ln -s /tmp /app/apps/web/.next/cache
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
