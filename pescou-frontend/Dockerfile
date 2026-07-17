FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG NUXT_PUBLIC_API_CORE_BASE=http://localhost:3001/api
ARG NUXT_PUBLIC_API_COMERCIAL_BASE=http://localhost:3003/api

ENV NUXT_PUBLIC_API_CORE_BASE=$NUXT_PUBLIC_API_CORE_BASE
ENV NUXT_PUBLIC_API_COMERCIAL_BASE=$NUXT_PUBLIC_API_COMERCIAL_BASE

RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0

COPY --from=builder /app/.output ./.output

USER node

# Cloud Run injeta PORT em runtime; local usa 3000 por padrão.
ENV PORT=3000
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
