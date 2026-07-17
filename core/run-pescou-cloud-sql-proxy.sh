#!/usr/bin/env bash
# Cloud SQL Auth Proxy — instância Pescou (sandbox/staging/prod).
# Pré-requisito: gcloud auth application-default login (conta com acesso ao projeto GCP)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Binário: no PATH por padrão; ou defina CLOUD_SQL_PROXY_BIN com caminho absoluto
PROXY_BIN="${CLOUD_SQL_PROXY_BIN:-cloud-sql-proxy}"

# OBRIGATÓRIO: defina CLOUD_SQL_INSTANCE antes de rodar, ex.:
#   export CLOUD_SQL_INSTANCE="<GCP_PROJECT_ID>:<GCP_REGION>:<INSTANCE_NAME>"
INSTANCE="${CLOUD_SQL_INSTANCE:-}"
PORT="${CLOUD_SQL_PORT:-5435}"

if [[ -z "$INSTANCE" ]]; then
  echo "Defina CLOUD_SQL_INSTANCE (connection name do Cloud SQL)." >&2
  echo "Exemplo: export CLOUD_SQL_INSTANCE=\"meu-projeto:us-central1:pescou-database\"" >&2
  exit 1
fi

# Instância só com IP privado na VPC: use CLOUD_SQL_PRIVATE_IP=1 (e rede até a VPC)
PROXY_EXTRA=()
if [[ "${CLOUD_SQL_PRIVATE_IP:-}" =~ ^(1|true|yes)$ ]]; then
  PROXY_EXTRA+=(--private-ip)
fi

if ! command -v "$PROXY_BIN" &>/dev/null && [[ ! -x "$PROXY_BIN" ]]; then
  echo "Binário não encontrado: $PROXY_BIN" >&2
  echo "Instale o Cloud SQL Auth Proxy ou defina CLOUD_SQL_PROXY_BIN com o caminho do executável." >&2
  exit 1
fi

echo "Pescou — Cloud SQL Proxy"
echo "  Instância: $INSTANCE"
echo "  Porta local: $PORT"
echo "  Repo root: $REPO_ROOT"

exec "$PROXY_BIN" "${PROXY_EXTRA[@]}" "$INSTANCE" --port "$PORT"
