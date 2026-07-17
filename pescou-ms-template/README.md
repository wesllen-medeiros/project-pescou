# Pescou — Template de Microserviço

Modelo **desacoplado** para criar backends de módulos de negócio (`comercial-backend`, `marketing-backend`, etc.).

## O que este template inclui

- Validação de **JWT** emitido pelo `pescou-backend` (mesmo `JWT_SECRET`)
- Guards de autenticação e papéis (`JwtAuthGuard`, `PapeisGuard`)
- TypeORM com **schema próprio** por serviço (`DB_SCHEMA`)
- Módulo de exemplo `exemplo` seguindo **C-S-R-M**
- Health check: `GET /api/health`
- Docker pronto

## O que NÃO inclui (fica no core)

- Login / emissão de JWT
- CRUD de tenants e usuários
- Gestão de permissões centralizada

## Como criar um novo microserviço

1. Copie esta pasta:
   ```bash
   cp -r pescou-ms-template comercial-backend
   ```
2. Renomeie em `package.json` (`name`, `SERVICE_NAME`).
3. Ajuste `PORT`, `DB_SCHEMA` e o schema na entidade do módulo.
4. Remova ou substitua o módulo `exemplo` pelo domínio real (leads, funil, etc.).
5. Mantenha `JWT_SECRET` **idêntico** ao `pescou-backend`.

## Desenvolvimento

```bash
cp .env.example .env
# Suba o Postgres via pescou-backend: npm run docker:dev (na pasta do core)
npm install
npm run start:dev
```

API: `http://localhost:3002/api`

## Endpoints de referência

```http
GET  /api/health
GET  /api/exemplo        # Bearer token do pescou-backend
POST /api/exemplo
```

## Arquitetura

Ver `agentes/workflows/create-module.md` e `agentes/skills/02-arquitetura-backend/SKILL.md`.
