<div align="center">
  <img src="./pescou-frontend/public/brand/sidebar.png" alt="Pescou" width="430" />

  <h3>Mais leads, mais vendas, menos esforço.</h3>

  <p>
    Plataforma SaaS multi-tenant para prospecção, enriquecimento,
    qualificação e gestão do ciclo comercial.
  </p>

  <p>
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
    <img alt="NestJS" src="https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white" />
    <img alt="Nuxt" src="https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
    <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" />
    <img alt="GCP" src="https://img.shields.io/badge/GCP-ready-4285F4?logo=googlecloud&logoColor=white" />
  </p>
</div>

---

## Sobre o Pescou

O **Pescou** é uma plataforma comercial modular que ajuda empresas a
encontrar oportunidades, enriquecer dados públicos, organizar leads e
acompanhar todo o funil de vendas em um único lugar.

O produto foi projetado como um **SaaS multi-tenant**: cada empresa cliente
(tenant) possui usuários, permissões, integrações e dados isolados. Um mesmo
frontend dá acesso somente aos módulos habilitados para aquele tenant.

### Problemas que o projeto resolve

- Reduz o trabalho manual de encontrar empresas com perfil comercial.
- Organiza prospecção, leads, follow-ups e etapas do funil.
- Enriquece empresas a partir de fontes públicas e conectores plugáveis.
- Classifica o fit comercial com apoio de IA, sem contato automático.
- Oferece indicadores de conversão e desempenho do processo de vendas.
- Mantém os dados de cada cliente isolados por `tenant_id`.

## Visão do produto

<div align="center">
  <img
    src="./pescou-frontend/public/brand/login.png"
    alt="Identidade visual do Pescou"
    width="420"
  />
</div>

### Fluxo comercial

```mermaid
flowchart LR
    A[Escolher ramos e região] --> B[Localizar empresas por CNAE]
    B --> C[Promover para prospecção]
    C --> D[Enriquecer dados públicos]
    D --> E[Classificar fit]
    E --> F[Converter em lead]
    F --> G[Gerenciar no funil]
    G --> H[Follow-up]
    H --> I[Analytics]
```

> O Pescou mantém uma pessoa no controle das decisões comerciais. O sistema
> sugere, organiza e classifica; ele não dispara contato automaticamente no MVP.

## Funcionalidades implementadas

### Core da plataforma

- Login com JWT.
- Cadastro de tenants (empresas clientes).
- Usuários e papéis de acesso.
- Módulos habilitados por tenant.
- Guards de autenticação e autorização.
- Isolamento lógico multi-tenant.

### Módulo Comercial

- Prospecção por ramo, CNAE, região e quantidade.
- Catálogo local para desenvolvimento.
- Conector BigQuery para catálogo nacional de CNPJs ativos.
- Promoção sob demanda de empresas para o PostgreSQL.
- Deduplicação por CNPJ e por tenant.
- Funil de vendas com estágios configuráveis.
- Cadastro, movimentação e qualificação de leads.
- Follow-ups e lembretes comerciais.
- Analytics do processo comercial.
- Integração Meta por tenant.
- Enriquecimento por site institucional, Google e Meta.
- Classificação de fit com OpenAI.
- Processamento inline ou assíncrono com Pub/Sub.

### Frontend

- Login e controle de sessão.
- Seleção de módulos.
- Prospecção por múltiplos ramos.
- Lista e filtros de empresas prospectadas.
- Conversão de empresas em leads.
- Funil comercial.
- Gestão de leads e follow-ups.
- Dashboard de analytics.
- Configuração da integração Meta.

## Arquitetura

O monorepo contém serviços independentes, executados juntos por Docker Compose.
Em produção, cada aplicação pode ser publicada separadamente no Cloud Run.

```mermaid
flowchart TB
    U[Usuário] --> F[Nuxt 4<br/>pescou-frontend :3000]

    F -->|Auth, tenants e usuários| C[NestJS Core<br/>pescou-backend :3001]
    F -->|Prospecção, leads e funil| B[NestJS Comercial<br/>comercial-backend :3003]

    C -->|schema core| P[(PostgreSQL 16)]
    B -->|schema comercial| P

    B --> Q[(BigQuery<br/>CNPJs ativos)]
    B --> M[Meta Graph API]
    B --> G[Google / sites públicos]
    B --> O[OpenAI]
    B -. fila opcional .-> S[Google Pub/Sub]
```

### Decisões principais

- **Frontend único:** uma experiência consistente para todos os módulos.
- **Backends desacoplados:** core e regras comerciais podem escalar
  independentemente.
- **Banco compartilhado, schemas separados:** reduz custo operacional sem
  misturar contextos.
- **JWT compartilhado:** o Core emite o token validado pelos microserviços.
- **C-S-R-M:** módulos NestJS seguem Controller, Service, Repository e Mapper.
- **Negócio em português:** nomes de métodos e regras seguem o domínio.

## Catálogo nacional de empresas

O catálogo possui dois modos:

| Ambiente | Modo | Fonte |
|---|---|---|
| Local / CI | `local` | Fixture JSON de desenvolvimento |
| GCP dev | `bigquery` | Recorte real da Receita, por exemplo uma UF |
| GCP produção | `bigquery` | Estabelecimentos ativos em todo o Brasil |

### Atenção sobre os dados locais

Os dados de `comercial-backend/data/empresas-br-sample/` são **fictícios** e
servem somente para desenvolver e demonstrar o fluxo. Eles não representam uma
consulta oficial à Receita Federal.

Para dados reais, o job de ingestão:

1. recebe os arquivos públicos de CNPJ;
2. mantém somente registros com situação cadastral `02` (ativa);
3. grava o curated no GCS;
4. carrega o BigQuery;
5. permite que o Comercial consulte por CNAE e região;
6. envia ao PostgreSQL apenas empresas promovidas pelo usuário.

```mermaid
flowchart LR
    R[Dados públicos CNPJ] --> J[Job de ingestão]
    J -->|somente situação 02| GCS[(GCS curated)]
    GCS --> BQ[(BigQuery)]
    BQ --> API[API Comercial]
    API -->|promoção sob demanda| SQL[(Cloud SQL)]
```

Consulte o guia detalhado em
[`core/EMPRESAS_BR.md`](./core/EMPRESAS_BR.md).

## Estrutura do monorepo

```text
project-pescou/
├── pescou-backend/       # Core: auth, tenants, usuários e permissões
├── comercial-backend/    # Prospecção, enriquecimento, leads e funil
├── pescou-frontend/      # Aplicação web Nuxt/Vue
├── pescou-ms-template/   # Base para novos microserviços NestJS
├── core/                 # Guias de GCP, Cloud SQL e catálogo CNPJ
├── agentes/              # Padrões de engenharia para agentes de IA
├── docker-compose.yml    # Orquestração da stack completa
├── PRD.md                # Visão de produto e roadmap
└── README.md
```

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | Nuxt 4, Vue 3, TypeScript |
| Backends | NestJS 11, TypeORM, TypeScript |
| Autenticação | JWT, Passport, bcrypt |
| Banco operacional | PostgreSQL 16 / Cloud SQL |
| Catálogo analítico | BigQuery e Cloud Storage |
| Integrações | Meta Graph API, Google Custom Search, sites públicos |
| Inteligência artificial | OpenAI |
| Mensageria | Google Pub/Sub |
| Infraestrutura | Docker Compose, Cloud Run, Secret Manager |

## Executando localmente

### Pré-requisitos

- Git
- Docker Desktop com Docker Compose
- Node.js 20+ (necessário para executar sem Docker)

### 1. Clone o repositório

```bash
git clone https://github.com/wesllen-medeiros/project-pescou.git
cd project-pescou
```

### 2. Crie os arquivos locais de ambiente

#### PowerShell

```powershell
Copy-Item .env.example .env
Copy-Item pescou-backend/.env.example pescou-backend/.env
Copy-Item comercial-backend/.env.example comercial-backend/.env
Copy-Item pescou-frontend/.env.example pescou-frontend/.env
```

#### Bash

```bash
cp .env.example .env
cp pescou-backend/.env.example pescou-backend/.env
cp comercial-backend/.env.example comercial-backend/.env
cp pescou-frontend/.env.example pescou-frontend/.env
```

Use o **mesmo `JWT_SECRET`** em `pescou-backend/.env` e
`comercial-backend/.env`.

### 3. Crie a rede Docker

```bash
docker network create pescou-network
```

Se a rede já existir, o Docker apenas informará que ela já foi criada.

### 4. Suba a stack

```bash
npm run docker:up
```

### 5. Crie os dados iniciais

```bash
npm run docker:seed
```

### Endereços locais

| Serviço | URL |
|---|---|
| Aplicação web | http://localhost:3000 |
| API Core | http://localhost:3001/api |
| Health Core | http://localhost:3001/api/health |
| API Comercial | http://localhost:3003/api |
| Health Comercial | http://localhost:3003/api/health |
| PostgreSQL | `localhost:5433` |
| Adminer (opcional) | http://localhost:8080 |

Para iniciar o Adminer:

```bash
npm run docker:tools
```

### Usuário local de demonstração

O seed cria um gestor comercial local:

```text
E-mail: gestor@demo.pescou
Senha:  Gestor@123456
```

Essas credenciais são exclusivas do ambiente local e devem ser substituídas em
qualquer ambiente compartilhado.

## Desenvolvimento por aplicação

Instale e execute cada aplicação em seu próprio diretório:

```bash
cd pescou-backend
npm install
npm run start:dev
```

```bash
cd comercial-backend
npm install
npm run start:dev
```

```bash
cd pescou-frontend
npm install
npm run dev
```

## Validação

```bash
# Core
cd pescou-backend
npm run build
npm test

# Comercial
cd ../comercial-backend
npm run build
npm test
npm run test:empresas-br-ingest

# Frontend
cd ../pescou-frontend
npm run build

# Template de microserviço
cd ../pescou-ms-template
npm run build
npm test
```

## Configuração para produção

Antes de publicar:

- use senhas e `JWT_SECRET` fortes;
- mantenha segredos no **Google Secret Manager**;
- configure `DB_SYNCHRONIZE=false`;
- use migrations para alterações de banco;
- configure CORS somente para domínios autorizados;
- use service accounts com menor privilégio;
- configure BigQuery para o catálogo real;
- defina limites de bytes consultados e quotas de enriquecimento;
- nunca envie `.env`, tokens OAuth ou chaves de API ao Git.

## Segurança e multi-tenancy

- Entidades de negócio carregam `tenant_id`.
- Repositórios e serviços aplicam o escopo do tenant autenticado.
- Papéis limitam operações administrativas e comerciais.
- URLs externas passam por validação para reduzir risco de SSRF.
- Tokens de integrações devem ser armazenados criptografados.
- O administrador da plataforma é a única função cross-tenant.

Encontrou uma vulnerabilidade? Não abra detalhes sensíveis em uma issue pública.
Entre em contato diretamente com o mantenedor.

## Documentação

- [PRD e roadmap](./PRD.md)
- [Backend Core](./pescou-backend/README.md)
- [Backend Comercial](./comercial-backend/README.md)
- [Infraestrutura e GCP](./core/README.md)
- [Base nacional de empresas](./core/EMPRESAS_BR.md)
- [Padrões de engenharia](./agentes/README.md)

## Roadmap resumido

- Catálogo nacional real no BigQuery.
- Evolução dos conectores públicos de enriquecimento.
- Processamento assíncrono em escala.
- Módulo de Marketing.
- Integrações futuras de WhatsApp e e-mail, respeitando LGPD e regras das
  plataformas.
- Observabilidade e deploy automatizado no GCP.

## Status

O projeto está em desenvolvimento ativo. O módulo Comercial possui fluxo
funcional local; integrações externas e catálogo nacional dependem da
configuração das respectivas credenciais e serviços GCP.

## Licença

Este repositório ainda não possui uma licença de uso definida. A publicação do
código-fonte não concede automaticamente permissão para uso, cópia,
modificação ou distribuição.

---

<div align="center">
  <img src="./pescou-frontend/public/brand/sidebar.png" alt="Pescou" width="260" />
  <p><strong>Mais leads, mais vendas, menos esforço.</strong></p>
</div>
