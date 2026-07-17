# Contas e projeto GCP — Pescou

Substitua os placeholders abaixo pelos valores reais do seu ambiente (sandbox, staging ou produção).

## Placeholders

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `GCP_PROJECT_ID` | ID do projeto no Google Cloud | `meu-projeto-sandbox` |
| `GCP_REGION` | Região padrão | `us-central1` |

---

## Comandos

```bash
# Ver contas já autenticadas
gcloud auth list

# Adicionar ou trocar a conta ativa no CLI
gcloud auth login

# Credenciais usadas pelo Cloud SQL Auth Proxy e SDKs (ADC)
gcloud auth application-default login

# Definir projeto ativo (substitua GCP_PROJECT_ID)
gcloud config set project <GCP_PROJECT_ID>
```

## Configuração nomeada (opcional)

Evita misturar credenciais com outros projetos no mesmo computador:

```bash
gcloud config configurations create pescou-sandbox
gcloud config set project <GCP_PROJECT_ID> --configuration=pescou-sandbox
gcloud config configurations activate pescou-sandbox
```

---

Conexão **Cloud SQL** do Pescou (proxy local): ver **[CLOUD_SQL_PROXY.md](./CLOUD_SQL_PROXY.md)** e `./run-pescou-cloud-sql-proxy.sh`.
