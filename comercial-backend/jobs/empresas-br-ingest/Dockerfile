# Cloud Run Job — ingestão CNPJ (só ativas)
# Build a partir da pasta jobs/empresas-br-ingest
FROM node:20-slim
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY sql ./sql
ENV FONTE=sample
ENV NODE_ENV=production
CMD ["node", "src/ingest.mjs"]
