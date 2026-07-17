---
name: pescou-ux-feedback
description: Padrões de UX e feedback ao usuário para o frontend do Pescou.
---

# Padrões de UX e Feedback do Usuário

Este guia define como garantir uma experiência de usuário premium e reativa no Pescou, focando em feedbacks claros e interfaces fluidas.

## Estados de carregamento (loading)

O usuário nunca deve se perguntar se o sistema travou.

1. **Skeletons**: Use skeletons para carregamentos de listas ou cards inteiros.
2. **Spinners de botão**: Ao clicar em "Salvar" ou "Enviar", o botão deve entrar em estado de loading e ficar desabilitado (`disabled`).
3. **Empty states**: Quando uma lista estiver vazia, mostre uma ilustração amigável ou um texto explicativo em vez de uma tela branca.

## Mensagens e toasts

Use feedbacks visuais para todas as ações importantes.

1. **Sucesso**: Sempre mostre um toast de sucesso ao salvar, deletar ou atualizar um registro.
2. **Erro**: Mensagens de erro devem ser claras e, se possível, sugerir uma ação ("Tente novamente em instantes"). Evite códigos de erro técnicos para o usuário final.
3. **Confirmação**: Ações destrutivas (excluir lead, remover tenant) DEVEM sempre exibir um modal de confirmação.

## Interatividade e micro-interações

1. **Hover effects**: Botões e itens clicáveis devem ter mudança sutil de cor ou escala no `hover`.
   - Botões primários: `--pescou-azul-escuro` → `--pescou-azul-claro` no hover.
2. **Transições**: Use `transitions` suaves ao abrir drawers, modais ou ao filtrar listas.
3. **Foco automatizado**: Ao abrir um formulário/modal, coloque o foco automaticamente no primeiro campo de input.
4. **Foco visível**: Outline ou borda com `var(--pescou-azul-claro)` em inputs e botões focados.

## Paleta de feedback (semântica)

Mantenha cores semânticas **fixas** para estados de sistema (não use azul da marca para erro/sucesso):

| Estado | Cor sugerida | Uso |
|--------|--------------|-----|
| Sucesso | Verde (`#22c55e`) | Toast de salvamento, badges "ativo" |
| Erro | Vermelho (`#ef4444`) | Validação, falhas de API |
| Alerta | Amarelo (`#eab308`) | Avisos, token OAuth expirando |

Ações primárias (Salvar, Entrar, Confirmar) usam `--pescou-azul-escuro`; links e destaques secundários usam `--pescou-azul-claro`.

## Resumo

- **Reatividade**: O sistema deve reagir a cada ação do usuário imediatamente.
- **Consistência**: Marca em azul escuro/claro; feedback de sistema em verde/vermelho/amarelo.
- **Menos é mais**: Não polua a tela com informações desnecessárias; use hierarquia visual clara.
