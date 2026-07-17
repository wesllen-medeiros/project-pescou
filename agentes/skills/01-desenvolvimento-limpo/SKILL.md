---
name: pescou-clean-code
description: Padrões de Clean Code, comentários, logs e nomenclatura em português para o Pescou.
---

# Padrões de Clean Code: Comentários e Logs

Este guia define como os desenvolvedores devem se comportar em relação à escrita de comentários e emissão de logs no projeto Pescou. O objetivo é manter o código limpo, profissional e livre de "ruído".

## Comentários: o que NÃO fazer

Não queremos "sujar" o código com informações óbvias ou inúteis.

1. **Código comentado**: NUNCA deixe blocos de código comentados. Se o código não é mais usado, **delete-o**. O Git serve para recuperar o histórico se necessário.
2. **Comentários óbvios**: Não comente o que o código faz se o nome da função já diz isso.
   - ❌ `// Busca o lead pelo ID` -> `buscarLeadPorId(id)`
3. **Comentários de "aviso" sem ação**: Evite comentários como `// Cuidado aqui` ou `// Fiz isso rápido`. Se algo está ruim, use `// TODO: [descrição]` ou corrija.

## Comentários: o que fazer

Use comentários apenas para explicar o **"PORQUÊ"**, não o **"QUÊ"**.

1. **Decisões complexas**: Se você teve que usar um algoritmo específico ou uma regra de negócio complexa que não é óbvia, explique o motivo.
2. **Documentação de API (JSDoc)**: Use comentários formatados para descrever parâmetros e retornos de funções públicas complexas.
3. **Tags especiais**:
   - `// TODO: [nome]` — Algo que precisa ser feito futuramente.
   - `// FIXME:` — Algo que está quebrado e precisa de conserto urgente.
   - `// WARNING:` — Informação crucial de segurança ou performance.

## Padrões de logging

Logs são ferramentas de diagnóstico, não devem ser usados para "printar" variáveis durante o desenvolvimento e esquecidos lá.

1. **Use o NestJS Logger**: NUNCA use `console.log`, `console.error` ou `console.warn`. Use a classe `Logger` do `@nestjs/common`.
2. **Categorize os logs**:
   - `Logger.log()`: Informações importantes de fluxo (ex: "Servidor iniciado", "Job de sincronização finalizado").
   - `Logger.error()`: Erros críticos que precisam de atenção. Sempre inclua o `stack trace`.
   - `Logger.warn()`: Situações inesperadas mas que não quebram o sistema.
   - `Logger.debug()`: Informações detalhadas que só aparecem em ambiente de desenvolvimento.
3. **Remova logs de debug**: Antes de enviar um Pull Request, certifique-se de que removeu todos os logs temporários que você usou para testar.

## Idioma e nomenclatura (Padrão Pescou)

O idioma oficial para lógica de negócio é o **Português**.

1. **Funções e métodos**: Devem ser SEMPRE em português, utilizando verbos claros.
   - ✅ `buscarLead()`, `qualificarLead()`, `processarTenant()`
   - ❌ `getLead()`, `qualifyLead()`, `processTenant()`
2. **Variáveis e propriedades**: Siga o mesmo padrão.
   - ✅ `tenantId`, `leadQualificado`, `listaLeads`
   - ❌ `tenant_id` (em TS use camelCase), `qualifiedLead`, `leadList`
3. **Exceção**: Termos técnicos universais ou de infraestrutura (ex: `id`, `url`, `key`, `jwt`) podem ser mantidos em inglês.

## Segurança e configuração

Nunca devemos expor segredos ou configurações sensíveis no código-fonte.

1. **Variáveis de ambiente**: Use `ConfigService` do NestJS de forma consistente em todo o backend (ou `process.env` apenas se o projeto já padronizou assim — nunca misture os dois no mesmo módulo).
2. **Credenciais**: É terminantemente PROIBIDO ter senhas, chaves de API, tokens ou segredos hardcoded no código.
3. **Mappers obrigatórios**: Toda lógica de transformação de dados para resposta (ex: formatar datas, ocultar campos sensíveis, mascarar tokens OAuth) DEVE estar em um arquivo `.mapper.ts` separado. O Service não deve formatar dados de saída.
4. **Revisão obrigatória**: Sempre que esta skill for vinculada a uma tarefa, revise o código COMPLETO em busca de credenciais expostas, falta de padronização de idioma e uso correto de mappers.

## Resumo

- **Código limpo é autoexplicativo**: Se você precisa de muitos comentários, talvez seu código precise ser refatorado.
- **Idioma obrigatório**: Desenvolvemos em **Português** (camelCase).
- **Não deixe rastro**: O código deve parecer que foi escrito por alguém que se importa com a qualidade a longo prazo.
