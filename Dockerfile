FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

FROM dependencies AS build
COPY . .
RUN npm run contract:check && npm run typecheck && npm run build

FROM node:24-bookworm-slim AS web
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3100
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3100
HEALTHCHECK --interval=20s --timeout=5s --start-period=15s \
  CMD node -e "fetch('http://127.0.0.1:3100/').then(r=>{if(!r.ok)process.exitCode=1}).catch(()=>process.exitCode=1)"
CMD ["node", ".output/server/index.mjs"]

FROM node:24-bookworm-slim AS gateway
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3090
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node contracts/gateway.generated.mjs ./contracts/gateway.generated.mjs
COPY --chown=node:node gateway/index.mjs gateway/session-store.mjs gateway/web.mjs ./gateway/
USER node
EXPOSE 3090
CMD ["node", "gateway/index.mjs"]
