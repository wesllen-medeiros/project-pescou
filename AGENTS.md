# Agentes — instruções para o Cursor

Este repositório usa a pasta **`agentes/`** como fonte única de padrões de engenharia para o agente de IA.

## Obrigatório antes de codificar

1. Leia `agentes/README.md`.
2. Leia a(s) skill(s) aplicável(is) em `agentes/skills/`.
3. Se for criar módulo NestJS, leia `agentes/workflows/create-module.md`.
4. Para contexto de produto, leia `PRD.md`.

## Estrutura de `agentes/`

```
agentes/
├── README.md              # Índice e visão geral
├── skills/                # 7 skills numeradas (padrões obrigatórios)
├── rules/                 # Regras por glob (espelhadas em .cursor/rules/)
├── workflows/             # Processos (ex.: create-module)
└── prompts/               # Templates (ex.: auditoria de segurança)
```

## Integração com o Cursor

- **Regra global**: `.cursor/rules/00-pescou-agentes.mdc` (`alwaysApply: true`) — força consulta a `agentes/`.
- **Regras por arquivo**: `.cursor/rules/pescou-backend-*.mdc` — ativadas ao editar `pescou-backend/`.

A pasta `agentes/` é a **fonte de verdade**. Ao alterar padrões, edite `agentes/` e mantenha `.cursor/rules/` sincronizado.

## Infraestrutura

Guias de GCP, Cloud SQL Proxy e SSH: pasta `core/` (`core/README.md`).
