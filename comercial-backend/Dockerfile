FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY data ./data

ENV CATALOGO_EMPRESAS_MODE=local
ENV CATALOGO_EMPRESAS_SAMPLE_PATH=/app/data/empresas-br-sample/empresas-ativas.json

USER node

ENV PORT=3003
EXPOSE 3003

CMD ["node", "dist/main.js"]
