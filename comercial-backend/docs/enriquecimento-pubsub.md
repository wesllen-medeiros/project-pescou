# Fila de enriquecimento (Pub/Sub)

## Modos

| `ENRIQUECIMENTO_FILA` | Comportamento |
|-----------------------|---------------|
| `inline` (default) | Processa na mesma instância (local/CI) |
| `pubsub` | Publica em `ENRIQUECIMENTO_PUBSUB_TOPIC` (default `enriquecimento.solicitado`) |

Para GCP, crie o tópico e uma subscription push para o Cloud Run do `comercial-backend` (endpoint futuro) ou use um Cloud Run Job que consome o pull. Em `pubsub`, se o cliente não estiver instalado/autenticado, há **fallback inline**.

## Dependência opcional

```bash
npm install @google-cloud/pubsub
```

## Payload

```json
{ "tipo": "empresa"|"lead", "id": "<uuid>", "tenantId": "<uuid>" }
```
