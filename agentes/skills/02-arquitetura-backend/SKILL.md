---
name: pescou-backend-architecture
description: Padrão de arquitetura desacoplada C-S-R-M para módulos NestJS do Pescou.
---

# Arquitetura Desacoplada NestJS (Padrão Pescou)

Este guia define o padrão obrigatório para a criação de novos módulos no backend do Pescou. O objetivo é garantir o desacoplamento total entre as camadas, facilitando a manutenção e testes.

## Estrutura do módulo

Cada novo módulo deve seguir rigorosamente esta estrutura de diretórios:

```text
src/modules/nome-do-modulo/
├── entities/           # Entidades TypeORM (definição da tabela)
├── mappers/            # Transformação de dados, segurança e formatação de saída
├── dtos/               # Data Transfer Objects (validação de entrada/saída)
├── nome.controller.ts  # Pontos de entrada (HTTP) e roteamento
├── nome.service.ts     # Orquestração e lógica de negócio
├── nome.repository.ts  # Acesso ao banco de dados (consultas SQL/TypeORM)
└── nome.module.ts      # Registro de dependências e injeção
```

## Responsabilidades de cada camada

### 1. Repository

O repositório customizado é a **única** camada que deve interagir diretamente com o banco de dados.

- **Regra**: O Service NUNCA deve chamar o banco diretamente via TypeORM. Use o repositório.
- **Multi-tenant**: Toda query deve filtrar por `tenant_id` quando o recurso for escopado por tenant (exceto papéis de admin da plataforma com guard explícito).

### 2. Mapper

O Mapper isola a forma como os dados são apresentados.

- `toResponse(entity, usuario)`: Remove senhas, tokens OAuth e campos internos antes de enviar ao cliente.
- `generateHistoryEntries()`: Converte mudanças de estado em textos legíveis para o histórico (quando aplicável).

### 3. Service

O serviço atua como maestro, chamando o repositório para persistir e o mapper para formatar.

- **Regra**: O Service não deve conter queries complexas nem lógica de segurança de JSON.
- **Regra**: Validação de ownership (IDOR) acontece no Service, não só no Mapper.

### 4. Controller

- Lida com roteamento e validação básica com DTOs.
- Aplica guards de autenticação e autorização.

## Convenções de nomenclatura

- **Classes, interfaces e entidades**: `PascalCase` (ex: `LeadService`).
- **Funções, variáveis e instâncias**: `camelCase` (ex: `buscarLead`).
- **Arquivos e pastas**: `kebab-case` (ex: `lead.controller.ts`).
- **Constantes dinâmicas**: `UPPER_SNAKE_CASE` (ex: `JWT_SECRET`).

## Padrões de nomes de funções (verbos)

- `buscar...`: Para consultas (ex: `buscarPorId`).
- `criar...`: Para novos registros.
- `atualizar...`: Para modificações.
- `excluir...`: Para remoções lógicas (`softDelete`).

## Tratamento de erros e exceções

NUNCA retorne erros genéricos. Use as exceções do NestJS:

- `NotFoundException('...')`: Recurso não existe.
- `BadRequestException('...')`: Dados de entrada inválidos.
- `ForbiddenException()`: Falta de permissão.

## Princípios de Clean Code

1. **DRY**: Não repita lógica; crie métodos no Mapper ou helpers compartilhados.
2. **Funções pequenas**: Cada função deve fazer apenas **uma coisa**.
3. **Tipagem forte**: Evite `any`. Use tipos reais do TypeScript.

## Gerenciamento de configuração e segredos

- **Use o ConfigService**: Sempre use o `ConfigService` para acessar variáveis do `.env`.
- **Sem fallbacks sensíveis**: NUNCA coloque valores padrão sensíveis (ex: `secret`) fixos no código.

## Exemplo de referência

Estude os módulos existentes em `pescou-backend/src/modules/` — por exemplo `tenants`, `usuarios` e `auth` — para ver estes padrões aplicados.
