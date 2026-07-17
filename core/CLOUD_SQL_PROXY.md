# Cloud SQL Proxy — Pescou

Conecta o PostgreSQL do **Pescou** na sua máquina via [Cloud SQL Auth Proxy](https://cloud.google.com/sql/docs/postgres/sql-proxy).

## Placeholders (configurar antes de usar)

| Campo | Variável / placeholder | Exemplo |
|--------|------------------------|---------|
| Connection name | `CLOUD_SQL_INSTANCE` | `<GCP_PROJECT_ID>:<GCP_REGION>:<INSTANCE_NAME>` |
| Projeto GCP | `GCP_PROJECT_ID` | `meu-projeto-sandbox` |
| Região | `GCP_REGION` | `us-central1` |
| Nome da instância | `INSTANCE_NAME` | `pescou-database` |
| Porta local | `CLOUD_SQL_PORT` | `5435` |

---

## Erro: `instance does not have IP of type "PUBLIC"`

A instância pode estar **somente com IP privado**; o proxy, por padrão, tenta o caminho **público**. Escolha **uma** opção abaixo.

### A) Desenvolvimento local (mais simples)

Quem administra o GCP precisa **ativar IP público** na instância:

1. [Console Cloud SQL](https://console.cloud.google.com/sql/instances) → sua instância → **Connections** / **Networking**.
2. Em **Public IP** → **Enable** (e, se exigido, **Authorized networks** com seu IP — avalie risco em sandbox).

Depois rode o script **sem** `CLOUD_SQL_PRIVATE_IP`.

### B) Manter só IP privado

1. Sua máquina precisa **alcançar a VPC** da instância (Cloud VPN, interconnect, bastion, etc.).
2. Suba o proxy com IP privado:

```bash
CLOUD_SQL_PRIVATE_IP=1 ./core/run-pescou-cloud-sql-proxy.sh
```

Sem rota até a VPC, `--private-ip` continua falhando — use a opção **A** ou outro acesso de rede.

---

## 1. Conta e credenciais

Use uma conta Google com permissão no projeto (ex.: Cloud SQL Client).

```bash
gcloud config set project <GCP_PROJECT_ID>
gcloud auth application-default login
```

Detalhes extras: ver [gcloud.MD](./gcloud.MD).

## 2. Subir o proxy

**Opção A — script (recomendado)** a partir da raiz do repositório:

```bash
chmod +x core/run-pescou-cloud-sql-proxy.sh   # só na primeira vez (Linux/macOS/Git Bash)
./core/run-pescou-cloud-sql-proxy.sh
```

**Opção B — comando manual**

```bash
cloud-sql-proxy <GCP_PROJECT_ID>:<GCP_REGION>:<INSTANCE_NAME> --port 5435
```

### Variáveis opcionais

| Variável | Padrão | Uso |
|-----------|--------|-----|
| `CLOUD_SQL_PROXY_BIN` | `cloud-sql-proxy` no PATH | Caminho absoluto do binário |
| `CLOUD_SQL_INSTANCE` | *(vazio — obrigatório definir)* | Connection name completo |
| `CLOUD_SQL_PORT` | `5435` | Porta local (`localhost`) |
| `CLOUD_SQL_PRIVATE_IP` | (vazio) | `1` / `true` / `yes` → passa `--private-ip` |

Exemplo com instância e porta customizadas:

```bash
CLOUD_SQL_INSTANCE="meu-projeto:us-central1:pescou-db" CLOUD_SQL_PORT=5435 ./core/run-pescou-cloud-sql-proxy.sh
```

## 3. App (`pescou-backend`)

Com o proxy rodando, o `pescou-backend/.env` típico aponta para o túnel:

- `DB_HOST=localhost`
- `DB_PORT=5435` (ou a porta do proxy)
- `DB_USERNAME` / `DB_PASSWORD` / `DB_NAME` conforme a instância Cloud SQL (TypeORM usa **`DB_NAME`**).

### `npm run docker:dev` (Nest dentro do container)

O proxy escuta no **host** (`127.0.0.1:5435`). Dentro do Docker, `localhost` é o próprio container. Use `host.docker.internal` + porta no compose (via `DOCKER_DB_HOST` / `DOCKER_DB_PORT`).

1. No host: `./core/run-pescou-cloud-sql-proxy.sh`
2. Depois: `npm run docker:dev` em `pescou-backend/`

Para usar o **Postgres do compose** em vez do Cloud SQL:

```bash
DOCKER_DB_HOST=pescou-postgres DOCKER_DB_PORT=5432 npm run docker:dev
```

*(Ajuste `pescou-postgres` para o nome do serviço no seu `docker-compose.yml`.)*

---

Instalação do binário: [Cloud SQL Auth Proxy](https://cloud.google.com/sql/docs/postgres/connect-auth-proxy#install) ou `gcloud components install cloud-sql-proxy`.
