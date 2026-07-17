---
description: Como criar um novo módulo desacoplado no Pescou Backend
---

# Criando um Novo Módulo Desacoplado

Siga estes passos para garantir que o novo módulo siga os padrões de arquitetura do Pescou.

## Pré-requisitos

- Backend alvo: `pescou-backend/` (ou futuro `comercial-backend/`, `marketing-backend/`).
- Ler a skill [02-arquitetura-backend](../skills/02-arquitetura-backend/SKILL.md).

## Passos

1. **Criar a entidade**:
   - Crie o arquivo em `src/modules/{nome}/entities/{nome}.entity.ts`.
   - Defina as colunas e relacionamentos conforme o padrão TypeORM.
   - Inclua `tenant_id` quando o recurso for escopado por tenant.

2. **Criar o repositório customizado**:
   - Crie `src/modules/{nome}/{nome}.repository.ts`.
   - Estenda `Repository<{Entity}>` e injete o `DataSource`.
   - Implemente métodos específicos de busca (ex: `buscarAtivosPorTenant`, `buscarPorIdComDetalhes`).
   - **Regra**: O Service NUNCA deve chamar o banco diretamente via TypeORM; use sempre este repositório.

3. **Criar o mapper**:
   - Crie `src/modules/{nome}/mappers/{nome}.mapper.ts`.
   - Implemente `toResponse(entidade, usuario)` para filtrar dados sensíveis.
   - Implemente lógica de histórico se o módulo exigir rastreamento de mudanças.

4. **Criar o serviço**:
   - Injete o Repositório e o Mapper.
   - **Regra**: Não use `@InjectRepository` diretamente no serviço. Injete apenas o Custom Repository.
   - Valide ownership e `tenant_id` antes de atualizar ou excluir.
   - Use o Mapper no final de métodos de busca para garantir a segurança dos dados retornados.

5. **Criar DTOs**:
   - Crie classes em `src/modules/{nome}/dtos/` com `class-validator`.
   - Nunca use `@Body() x: any`.

6. **Criar o controller**:
   - Delegue a lógica para o serviço.
   - Use DTOs para validação de entrada.
   - Aplique guards de autenticação e autorização.

7. **Registrar no módulo**:
   - Certifique-se de que Repository, Service e Mapper estão nos `providers` e `exports` de `{nome}.module.ts`.
   - Importe o módulo em `app.module.ts`.

8. **Validar**:
   - Execute `npm run lint`.
   - Siga o checklist da skill [05-validacao-qa-pre-commit](../skills/05-validacao-qa-pre-commit/SKILL.md).
