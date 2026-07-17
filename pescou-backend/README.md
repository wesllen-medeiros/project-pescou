# Pescou Backend (Core)

Backend central do ecossistema **Pescou**: banco de dados (schema `core`), autenticação JWT, tenants, usuários e permissões multi-tenant.

## Módulos

| Módulo | Rota base | Responsabilidade |
|--------|-----------|------------------|
| `auth` | `/api/auth` | Login JWT, perfil do usuário logado |
| `tenants` | `/api/tenants` | CRUD de empresas-clientes (multi-tenant) |
| `usuarios` | `/api/usuarios` | Usuários e papéis, escopados por tenant |

## Papéis (`PapelUsuario`)

- `admin_plataforma` — operador cross-tenant
- `admin_tenant` — admin do tenant
- `gestor_comercial`, `vendedor`, `gestor_marketing`, `marketing`

## Docker (produção — simula Cloud Run)

```bash
cp .env.example .env
npm run docker:up      # Postgres + API em modo produção
npm run docker:seed    # cria admin + tenant demo
npm run docker:tools   # Adminer (opcional)
```

Ou suba **todo o ecossistema** na raiz do monorepo:

```bash
cd ..
cp .env.example .env
npm run docker:up
npm run docker:seed
```

API: `http://localhost:3001/api` · Health: `http://localhost:3001/api/health`

**Postgres (host):** `localhost:5433` — usuário/senha `pescou` / `pescou`

## Modos de execução

| Modo | Comando | Observação |
|------|---------|------------|
| Stack completa (produção) | `npm run docker:up` (raiz) | Frontend + backends + Postgres |
| Só core (produção) | `npm run docker:up` (este repo) | Postgres + API |
| Backend local | `npm run start:dev` | `localhost:5433` via `.env` |

## Endpoints principais

```http
POST /api/auth/login
GET  /api/auth/me          # Bearer token
GET  /api/tenants
POST /api/tenants          # admin_plataforma
GET  /api/usuarios
POST /api/usuarios         # admin_plataforma | admin_tenant
```

## Arquitetura

Padrão **C-S-R-M** — ver `agentes/skills/02-arquitetura-backend/SKILL.md`.

Microserviços de negócio (Comercial, Marketing) devem ser criados a partir de `pescou-ms-template/`, validando o mesmo `JWT_SECRET` emitido por este backend.
