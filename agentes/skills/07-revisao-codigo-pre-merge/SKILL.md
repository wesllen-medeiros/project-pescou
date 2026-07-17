---
name: pescou-code-review
description: Critérios e postura para revisão de código (Pull Requests) no Pescou.
---

# Padrões de Revisão de Código

Este guia define como as revisões de código (Pull Requests) devem ser conduzidas no Pescou para garantir qualidade e disseminação de conhecimento.

## Objetivos da revisão

1. **Qualidade**: Garantir que o código segue os padrões arquiteturais e de segurança estabelecidos.
2. **Consistência**: Manter o estilo de código uniforme em todo o projeto.
3. **Conhecimento**: Compartilhar como cada parte do sistema funciona entre os membros da equipe.

## O que revisar (checklist do revisor)

### 1. Funcionalidade e lógica

- As alterações realmente resolvem o problema proposto?
- Existe algum edge case que não foi tratado?
- A lógica de negócio está correta e fácil de entender?

### 2. Padrões Pescou (obrigatórios)

- O backend segue o padrão **Controller-Service-Repository-Mapper**?
- O frontend usa **Composition API** e segue os padrões de componentização?
- As rotas e nomes de funções seguem a skill de **nomenclatura em português**?

### 3. Segurança e configuração

- O desenvolvedor usou `ConfigService` para variáveis sensíveis?
- Há algum segredo (API keys, tokens OAuth, senhas) vazado no código?
- As permissões (guards) e isolamento por `tenant_id` foram aplicados corretamente?

### 4. Código limpo

- Há logs de debug (`console.log`) esquecidos?
- Existem blocos de código comentados? (Remova-os!)
- Os comentários explicam o "porquê" e não o "quê"?

## Comportamento do revisor

- **Seja construtivo**: Em vez de "Isso está errado", use "O que você acha de tentarmos dessa forma para seguir o padrão X?".
- **Elogie**: Se encontrar uma solução elegante, comente elogiando.
- **Explique**: Não peça mudanças sem explicar o motivo técnico baseado nas skills do projeto.

## Processo de aprovação

Aprovação total (`Approve`) só deve ser dada quando:

- Todos os comentários e sugestões críticas forem resolvidos.
- O código passar em todas as regras de linting.
- O revisor tiver certeza de que a funcionalidade foi testada manualmente (conforme a skill de QA).
