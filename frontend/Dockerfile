# ---------- base: instala dependências ----------
FROM node:20-slim AS deps
WORKDIR /app
ENV CI=true
COPY package.json package-lock.json* ./
RUN npm ci --no-fund --no-audit

# ---------- build: compila o Next ----------
FROM node:20-slim AS build
WORKDIR /app
ENV CI=true
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- runtime: imagem pequena p/ rodar ----------
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copia apenas o necessário para rodar
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/node_modules ./node_modules

# Porta padrão do Next
EXPOSE 3000

# Em runtime você define MCP_CLIENT_BACKEND via env/compose
# Ex.: MCP_CLIENT_BACKEND=http://mcp-client-backend:8080/api
ENV PORT=3000

CMD ["npm", "run", "start", "--", "-p", "3000"]