# Base nacional de empresas (CNPJ) — Pescou

Catálogo frio de estabelecimentos **ativos** da Receita Federal no GCP, com promoção sob demanda para o Postgres do Comercial.

Código e fixtures ficam no microserviço **`comercial-backend/`**.

## Arquitetura

| Camada | Onde | Conteúdo |
|--------|------|----------|
| Raw | GCS `raw/ano_mes/` | Dump mensal completo (lifecycle curto) |
| Curated | GCS `curated/` + BigQuery | Somente `situacao_cadastral = 02` (ATIVA) |
| Hot | Cloud SQL `comercial.empresas_prospectadas` | CNPJs promovidos por tenant |

## Ambientes

| Env | Modo app | Fonte |
|-----|----------|-------|
| Local / CI | `CATALOGO_EMPRESAS_MODE=local` | [`comercial-backend/data/empresas-br-sample/empresas-ativas.json`](../comercial-backend/data/empresas-br-sample/empresas-ativas.json) |
| GCP `dev` | `CATALOGO_EMPRESAS_MODE=bigquery` | Dataset `empresas_br_dev` (sample UF) |
| GCP `prod` | `CATALOGO_EMPRESAS_MODE=bigquery` | Dataset `empresas_br` (ativas BR) |

## Ingestão

Job em [`comercial-backend/jobs/empresas-br-ingest`](../comercial-backend/jobs/empresas-br-ingest).

### Comandos prontos (Windows / macOS / Linux)

Na raiz do `comercial-backend`:

```bash
# Receita (UF=SP) → GCS → BigQuery (dev)
npm run ingest:empresas-br:receita-sp-dev

# Sample local → GCS → BigQuery (validar pipeline sem dump Receita)
npm run ingest:empresas-br:sample-dev
```

Pré-requisitos para `receita-sp-dev`:
- `gcloud` e `bq` autenticados no projeto GCP
- CSVs em `comercial-backend/data/empresas-br-sample/testdata/` (`Estabelecimentos.csv`, `Empresas.csv`)
  - ou `RECEITA_ESTABELECIMENTOS_PATH` / `RECEITA_EMPRESAS_PATH`

Overrides (PowerShell):

```powershell
$env:FILTRO_UF="RJ"
$env:GCS_BUCKET="pescou-empresas-br-dev"
$env:BQ_DATASET="empresas_br_dev"
npm run ingest:empresas-br:receita-sp-dev
```

### Comandos manuais

```bash
cd comercial-backend
npm run ingest:empresas-br
# ou:
cd comercial-backend/jobs/empresas-br-ingest
FONTE=sample npm run ingest

# Recorte Receita (requer CSVs locais; filtra só ativas)
# Bash:
FONTE=receita FILTRO_UF=SP UPLOAD_GCS=true LOAD_BQ=true \
  GCS_BUCKET=pescou-empresas-br-dev \
  BQ_DATASET=empresas_br_dev \
  npm run ingest

# PowerShell:
$env:FONTE="receita"
$env:FILTRO_UF="SP"
$env:UPLOAD_GCS="true"
$env:LOAD_BQ="true"
$env:GCS_BUCKET="pescou-empresas-br-dev"
$env:BQ_DATASET="empresas_br_dev"
npm run ingest
```

### Regra obrigatória

Incluir no curated/BQ **apenas** `situacao_cadastral = 02` (ATIVA). Demais situações são descartadas.

## Provisionamento GCP (checklist)

```bash
# Bucket
gcloud storage buckets create gs://pescou-empresas-br-dev --location=SOUTHamerica-EAST1

# Datasets
bq mk --location=SOUTHamerica-EAST1 empresas_br_dev
bq mk --location=SOUTHamerica-EAST1 empresas_br
```

Schema sugerido: [`comercial-backend/jobs/empresas-br-ingest/sql/schema_empresas_br.sql`](../comercial-backend/jobs/empresas-br-ingest/sql/schema_empresas_br.sql).

## Controles de custo

- Queries do app com `maximumBytesBilled` e sempre filtrar `uf` / `cnae`.
- Não carregar o dump completo no Cloud SQL.
- Enriquecimento sob demanda (quota por tenant).
- Lifecycle GCS: raw antigo → Nearline/Coldline.

## Produto

Endpoints no `comercial-backend`:

- `GET /comercial/catalogo-empresas` — busca no catálogo
- `POST /comercial/catalogo-empresas/promover` — CNPJ → `empresas_prospectadas`
- Prospecção comercial usa o catálogo filtrado por ramo/CNAE/UF

Ver também: `.env.example` do `comercial-backend` (`CATALOGO_*`, `GOOGLE_CSE_*`, `ENRIQUECIMENTO_FILA`).
