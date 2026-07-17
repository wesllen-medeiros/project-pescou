---
name: pescou-qa-checklist
description: Checklist obrigatório de análise de código e QA manual antes de considerar uma tarefa concluída no Pescou.
---

# Padrões de Análise de Código e QA

Este guia define o processo obrigatório de validação ao finalizar qualquer nova funcionalidade ou correção de bug no Pescou.

## Check-list de análise de código (linting e tipagem)

Antes de considerar o código pronto, execute e verifique:

1. **Linter**: O código deve passar sem erros no ESLint.
   - `npm run lint` (no backend e frontend).
2. **TypeScript**: Verifique se não há nenhum `any` injustificado e se todos os tipos estão corretos.
3. **Complexidade**: Se uma função tem muitos `if` aninhados ou mais de 50 linhas, ela deve ser simplificada ou dividida.

## Estratégia de testes manuais (QA)

Siga este fluxo para testar uma nova funcionalidade:

1. **Caminho feliz**: O recurso funciona como esperado com dados perfeitos?
2. **Caminho com erro**: O sistema lida bem com dados inválidos? (campos vazios, formatos errados).
3. **Feedback visual**: O carregamento aparece? A mensagem de sucesso/erro é clara?
4. **Persistência**: Os dados foram salvos no banco? (Adminer local ou Cloud SQL conforme ambiente).

## Validação de segurança e performance

1. **Permissões e multi-tenant**: Teste com um usuário de outro tenant. O sistema bloqueia acesso cruzado (IDOR)?
2. **Papéis**: Teste com um usuário sem permissão para a ação. O guard bloqueia corretamente?
3. **Consultas ao banco**: Verifique se a funcionalidade não está fazendo consultas repetitivas (N+1) ou muito lentas.
4. **Segredos**: Verifique se nenhuma chave de API, token OAuth ou segredo foi deixado no código.

## Responsividade (frontend)

1. **Telas**: Teste em diferentes resoluções (Mobile, Tablet, Desktop).
2. **Interações**: Botões são fáceis de clicar? O layout quebra em telas menores?

## Quando considerar a tarefa "concluída"?

A tarefa só está pronta para merge se:

- [ ] O código segue a skill `pescou-backend-architecture` (backend).
- [ ] O código segue a skill `pescou-clean-code`.
- [ ] Os testes manuais foram realizados com sucesso em dev.
- [ ] Docker Compose sobe o serviço sem erros.
- [ ] O linter não acusou nenhum erro.
