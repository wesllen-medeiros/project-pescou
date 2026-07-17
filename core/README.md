# Pescou — Guia central de engenharia e conectividade

Bem-vindo ao **Pescou**, um sistema multi-tenant SaaS para prospecção, qualificação e gestão de leads com apoio de IA. Este diretório (`core/`) centraliza guias de infraestrutura, conectividade e padrões de engenharia — **não contém código de produto**.

---

## Visão geral

O Pescou é uma arquitetura de serviços desacoplados, orquestrados via Docker (local) e Cloud Run (produção), com agentes de IA embutidos no backend.

## Mapa de serviços

| Serviço | Diretório | Tecnologia | Porta (dev) | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| **Pescou Backend** | `pescou-backend/` | NestJS | `3001` *(configurar)* | Núcleo de regras de negócio, auth, tenants e módulos Comercial/Marketing. |
| **Pescou Frontend** | `pescou-frontend/` | Nuxt 4 | `3000` | Login JWT, dashboard e interface única. |
| **MS Template** | `pescou-ms-template/` | NestJS | `3002` | Modelo para microserviços desacoplados. |
| **Agentes & Skills** | `agentes/` | Rules/Skills | — | Diretrizes de comportamento do agente de IA e padrões de código. |

> **Nota:** Portas e nomes de serviço são sugestões — ajuste em cada `docker-compose.yml` e `.env` conforme o ambiente.

Futuros backends (`comercial-backend/`, `marketing-backend/`) serão extraídos do monólito quando houver necessidade de escalar/deploy independente (ver `PRD.md`). Use **`pescou-ms-template/`** como ponto de partida.

---

## Guia de conectividade local

Para garantir comunicação entre serviços em desenvolvimento, utilize uma rede Docker compartilhada.

### 1. Preparação

```bash
docker network create pescou-network
```

### 2. Comandos padronizados

Todos os repositórios devem seguir o mesmo padrão de scripts npm:

- `npm run docker:dev` — Inicia o container com logs em tempo real.
- `npm run docker:stop` — Interrompe e limpa o ambiente.
- `npm run docker:seed` — Popula o banco de dados (se aplicável).

### 3. Segurança e SSH

O acesso ao código e aos servidores deve ser feito via SSH. Siga o guia:

👉 **[Guia de Conexão GitHub SSH](./GITHUB_SSH.md)**

### 4. Banco de dados (Cloud SQL)

Para conectar o Postgres do GCP na máquina local:

👉 **[Cloud SQL Proxy](./CLOUD_SQL_PROXY.md)** e script `./run-pescou-cloud-sql-proxy.sh`

👉 **[Configuração gcloud](./gcloud.MD)**

### 5. Base nacional de empresas (CNPJ)

Catálogo frio (GCS + BigQuery, só ativas) e promoção para o Comercial:

👉 **[Empresas BR — ingestão e custos](./EMPRESAS_BR.md)**

---

## Padrões de excelência (The Pescou Way)

A integridade técnica é prioridade. Todos os desenvolvedores devem seguir as skills em `agentes/skills/`:

1. **[Clean Code & Logs](../agentes/skills/01-desenvolvimento-limpo/SKILL.md)**
2. **[Arquitetura C-S-R-M](../agentes/skills/02-arquitetura-backend/SKILL.md)**
3. **[Frontend Patterns](../agentes/skills/03-padroes-frontend/SKILL.md)**
4. **[UX & Feedback](../agentes/skills/04-padroes-ux-feedback/SKILL.md)**
5. **[QA pré-commit](../agentes/skills/05-validacao-qa-pre-commit/SKILL.md)**
6. **[Git Flow](../agentes/skills/06-processo-git-flow/SKILL.md)**
7. **[Revisão de código](../agentes/skills/07-revisao-codigo-pre-merge/SKILL.md)**

Workflow para novos módulos: **[create-module](../agentes/workflows/create-module.md)**

---

## Criando novos serviços

Ao expandir o ecossistema, siga os padrões de `agentes/` (Docker, auth JWT, multi-tenant, C-S-R-M) desde o primeiro commit. Template de microserviço: **a definir** quando `comercial-backend` ou `marketing-backend` forem extraídos.

---

*Time Pescou — Prospecção inteligente com IA, multi-tenant e compliance por design.*
