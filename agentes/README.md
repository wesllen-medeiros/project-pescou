# Pescou — Sistema de Agentes e Skills

Esta pasta contém as diretrizes e ferramentas que controlam o comportamento do agente de IA e padronizam o desenvolvimento do projeto **Pescou**.

## Como funciona

O diretório `agentes/` é o cérebro das regras do projeto:

- **Skills**: Localizadas em `./skills/`, são guias numerados que o agente de IA segue obrigatoriamente.
- **Rules**: Regras contextuais em `./rules/` (`.mdc`) aplicadas automaticamente por glob de arquivo.
- **Workflows**: Processos para criação de módulos e tarefas repetitivas.
- **Prompts**: Templates de auditoria e tarefas especializadas.

## Índice de Skills (Padrões do Projeto)

Siga estas skills em ordem de prioridade durante o desenvolvimento:

1. **[01-desenvolvimento-limpo](./skills/01-desenvolvimento-limpo/SKILL.md)**: Clean Code, logs (NestJS Logger) e nomenclatura em português.
2. **[02-arquitetura-backend](./skills/02-arquitetura-backend/SKILL.md)**: Padrão C-S-R-M (Controller, Service, Repository, Mapper).
3. **[03-padroes-frontend](./skills/03-padroes-frontend/SKILL.md)**: Componentização em Vue/Nuxt.
4. **[04-padroes-ux-feedback](./skills/04-padroes-ux-feedback/SKILL.md)**: UX premium (Skeletons, Toasts, confirmações).
5. **[05-validacao-qa-pre-commit](./skills/05-validacao-qa-pre-commit/SKILL.md)**: Checklist obrigatório antes do commit.
6. **[06-processo-git-flow](./skills/06-processo-git-flow/SKILL.md)**: Branches e Conventional Commits.
7. **[07-revisao-codigo-pre-merge](./skills/07-revisao-codigo-pre-merge/SKILL.md)**: Critérios para revisão de Pull Requests.

## Automação

- Use o workflow **[create-module](./workflows/create-module.md)** para gerar a estrutura de um novo módulo NestJS seguindo o padrão C-S-R-M.

## Integração com o Cursor

O Cursor lê esta pasta automaticamente via:

- **Regra global**: `.cursor/rules/00-pescou-agentes.mdc` (`alwaysApply: true`) — obriga consulta a `agentes/` antes de codificar.
- **Regras por arquivo**: `.cursor/rules/pescou-backend-*.mdc` e `pescou-frontend.mdc` — espelham `./rules/` e ativam por glob.
- **Entrada do agente**: `AGENTS.md` na raiz do repositório.

> **Fonte de verdade**: edite sempre `agentes/` primeiro; mantenha `.cursor/rules/` sincronizado.

## Backends cobertos pelas rules

Hoje o monorepo usa `pescou-backend/` como backend único. Quando `comercial-backend/` ou `marketing-backend/` forem extraídos, as rules em `./rules/` e `.cursor/rules/` devem ter os globs atualizados para incluí-los.
