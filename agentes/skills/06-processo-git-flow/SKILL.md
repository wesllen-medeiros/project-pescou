---
name: pescou-git-flow
description: Git Flow, branches e Conventional Commits para o Pescou.
---

# Padrões de Git Flow e Revisão de Código

Este guia define o fluxo de trabalho obrigatório com Git e as melhores práticas para revisões de código no time Pescou.

## Estrutura de branches

NUNCA faça commits diretos na `main` ou `develop`.

1. **`main`**: Código de produção. Estável e sempre "lançável".
2. **`develop`**: Código de integração para a próxima release.
3. **`feat/nome-da-feature`**: Para novos desenvolvimentos.
4. **`fix/nome-do-bug`**: Para correções de bugs.
5. **`refactor/nome-do-refactor`**: Para melhorias de código sem mudança de comportamento.

## Mensagens de commit (Conventional Commits)

Utilizamos o padrão **Conventional Commits**:

- `feat: adiciona qualificação automática de leads`
- `fix: corrige filtro de tenant no módulo de usuários`
- `docs: atualiza skill de arquitetura backend`
- `style: ajusta indentação e espaços`
- `refactor: desacopla lógica do service para o mapper`

## Processo de revisão de código (PR checklist)

Antes de aprovar um Pull Request, verifique:

1. **Arquitetura**: O código segue o padrão Controller-Service-Repository-Mapper?
2. **Segurança**: Há segredos ou credenciais fixas? Multi-tenant validado?
3. **Limpeza**: Há `console.log` ou código comentado desnecessário?
4. **Clean Code**: As funções são pequenas e os nomes são claros (em português)?
5. **Docker**: Novos serviços foram adicionados ao `docker-compose.yml` ou `Dockerfile`?

## Regra de ouro

"Deixe o código sempre um pouco melhor do que você o encontrou." — Se vir um pequeno erro em um arquivo que está editando, corrija-o, mesmo que não seja o foco da sua feature.
