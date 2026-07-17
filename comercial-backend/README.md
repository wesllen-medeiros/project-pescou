# comercial-backend

Microserviço **desacoplado** do módulo Comercial do Pescou.

## Responsabilidades

- Estágios do funil, leads, follow-ups
- Integração Meta (placeholder OAuth)
- Analytics comercial
- Prospecção IA (stub)

## Stack

- NestJS + TypeORM
- Schema PostgreSQL: `comercial`
- Porta padrão: **3003**
- Valida o mesmo JWT emitido pelo `pescou-backend` (porta 3001)

## Docker (produção — simula Cloud Run)

Pré-requisito: Postgres rodando (`pescou-backend` ou stack na raiz).

```bash
cp .env.example .env
npm run docker:up
```

Stack completa na raiz:

```bash
cd ..
npm run docker:up
```

API: `http://localhost:3003/api` · Health: `http://localhost:3003/api/health`

## Variáveis

| Variável | Descrição |
|----------|-----------|
| `JWT_SECRET` | **Mesmo valor** do `pescou-backend` |
| `DB_SCHEMA` | `comercial` |
| `PORT` | `3003` |

## API

Prefixo global: `/api`

Exemplos:
- `GET /api/comercial/estagios-funil`
- `GET /api/comercial/leads`
- `GET /api/comercial/analytics/resumo`

## Frontend

O `pescou-frontend` chama este serviço via `NUXT_PUBLIC_API_COMERCIAL_BASE=http://localhost:3003/api` após o usuário selecionar o módulo Comercial em `/modulos`.
