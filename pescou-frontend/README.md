# pescou-frontend

Frontend único do Pescou (Nuxt 4). Conecta ao core (`pescou-backend`) e aos microserviços de negócio (`comercial-backend`, etc.) conforme o módulo selecionado.

## Desenvolvimento local (sem Docker)

```bash
npm ci
npm run dev
```

Acesse: http://localhost:3000

## Docker — produção (padrão, simula Cloud Run)

Build multi-stage, `NODE_ENV=production`, sem volumes de código — **mesmo cenário do deploy**.

```bash
cp .env.example .env
npm run docker:up
```

Stack completa (recomendado, na raiz do monorepo):

```bash
cd ..
cp .env.example .env
npm run docker:up
npm run docker:seed
```

Acesse: http://localhost:3000

Parar: `npm run docker:stop`

### Variáveis (produção / Cloud Run)

| Variável | Quando | Descrição |
|----------|--------|-----------|
| `NUXT_PUBLIC_API_CORE_BASE` | **Build** | URL da API core no navegador |
| `NUXT_PUBLIC_API_COMERCIAL_BASE` | **Build** | URL da API comercial no navegador |
| `NUXT_API_CORE_INTERNAL` | **Runtime** | URL da API core para SSR (rede interna) |
| `NUXT_API_COMERCIAL_INTERNAL` | **Runtime** | URL da API comercial para SSR |

No Docker local, o browser usa `localhost:3001/3003` e o SSR usa `pescou-backend/comercial-backend` na rede Docker.

No Cloud Run, defina `NUXT_PUBLIC_*` no Cloud Build e `NUXT_API_*_INTERNAL` nas variáveis do serviço frontend.

## Docker — dev com hot-reload (opcional)

**Não simula produção.** Apenas para iterar UI sem rebuild:

```bash
npm run docker:dev
npm run docker:stop:dev
```

## Portas do ecossistema

| Serviço | Porta |
|---------|-------|
| `pescou-frontend` | 3000 |
| `pescou-backend` | 3001 |
| `comercial-backend` | 3003 |
| Postgres (host) | 5433 |
| Adminer (profile `tools`) | 8080 |
