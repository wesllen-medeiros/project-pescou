---
name: pescou-frontend-patterns
description: Padrões de componentização Vue 3/Nuxt 4 para o frontend do Pescou.
---

# Padrões de Componentização Vue/Nuxt

Este guia define como construir componentes consistentes e reutilizáveis no frontend do Pescou, utilizando Nuxt 4 e Vue 3.

## Estrutura do componente

Sempre utilize a sintaxe `script setup` e Composition API.

```vue
<script setup lang="ts">
// 1. Imports
// 2. Props Definition (sempre tipadas)
// 3. Emits Definition
// 4. State (refs, reactives)
// 5. Computed Properties
// 6. Methods/Functions
// 7. Lifecycle Hooks
</script>

<template>
  <!-- HTML semântico aqui -->
</template>

<style scoped>
/* CSS focado no componente */
</style>
```

## Regras de props e emits

1. **Props**: Devem ser sempre definidas com `defineProps`. Use interfaces TypeScript para objetos complexos.
   - ✅ `const props = defineProps<{ titulo: string; variante?: 'primary' | 'secondary' }>()`
2. **Emits**: Devem ser documentados com `defineEmits`.
   - ✅ `const emit = defineEmits<{ (e: 'salvar', dados: object): void; (e: 'fechar'): void }>()`
3. **Eventos**: Siga o padrão `handleNomeEvento` para funções que tratam cliques ou eventos internos.

## Estilização e CSS

1. **Escopo**: Sempre use `<style scoped>` para evitar vazamento de estilos.
2. **Variáveis**: Use variáveis de CSS globais em `pescou-frontend/assets/css/main.css` para cores e espaçamentos.
   - ✅ `color: var(--pescou-azul-escuro);`
   - ✅ `background: var(--pescou-azul-claro);`
   - ❌ Cores hex hardcoded espalhadas nos componentes.
3. **Nomenclatura**: Use nomes de classes que descrevam a função (ex: `.card-header`, `.submit-button`).

## Identidade visual e cores padrão (marca Pescou)

Cores extraídas do logo oficial. **Sempre** use estas variáveis — não invente outros azuis.

| Token CSS | Hex | Uso |
|-----------|-----|-----|
| `--pescou-azul-escuro` | `#0052FF` | Cor primária: botões, links, sidebar ativa, ícones principais |
| `--pescou-azul-claro` | `#40A9FF` | Cor secundária: hover, gradientes, destaques, bordas focadas |
| `--pescou-azul-accent` | `#00D8FF` | Acento do "!" do logo: CTAs pontuais, badges, ênfase em texto |
| `--pescou-fundo-escuro` | `#020617` | Fundo escuro (login, sidebar em tema dark) |

Aliases para compatibilidade:

| Alias | Aponta para |
|-------|-------------|
| `--primary-color` | `--pescou-azul-escuro` |
| `--secondary-color` | `--pescou-azul-claro` |

Bloco obrigatório em `assets/css/main.css`:

```css
:root {
  --pescou-azul-escuro: #0052ff;
  --pescou-azul-claro: #40a9ff;
  --pescou-azul-accent: #00d8ff;
  --pescou-fundo-escuro: #020617;

  --primary-color: var(--pescou-azul-escuro);
  --secondary-color: var(--pescou-azul-claro);
}
```

Gradiente de marca (texto ou headers, quando aplicável):

```css
.marca-gradiente {
  background: linear-gradient(180deg, var(--pescou-azul-claro) 0%, var(--pescou-azul-escuro) 100%);
}
```

## Assets de marca (logos)

Use os arquivos já versionados em `pescou-frontend/public/`:

| Arquivo | Caminho | Onde usar |
|---------|---------|-----------|
| Login | `/brand/login.png` | Tela de login — logo completo com tagline |
| Sidebar | `/brand/sidebar.png` | Barra lateral — logo compacto "pescou!" |
| Aba do navegador | `/favicon.png` | Favicon / `app.head.link` no `nuxt.config` |

Exemplo no Nuxt:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    },
  },
})
```

```vue
<!-- pages/login.vue -->
<img src="/brand/login.png" alt="Pescou — Mais leads, mais vendas, menos esforço" />
```

```vue
<!-- components/layout/AppSidebar.vue -->
<img src="/brand/sidebar.png" alt="Pescou" class="sidebar-logo" />
```

## Melhores práticas

- **Single Responsibility**: Se um componente crescer demais (ex: > 300 linhas), divida-o em sub-componentes.
- **Dumb vs Smart Components**:
  - **Dumb (UI)**: Apenas recebe dados via props e emite eventos. Ficam em `components/`.
  - **Smart (Pages)**: Gerenciam estado, chamam APIs e passam dados para os componentes UI. Ficam em `pages/`.
- **Slots**: Use slots para criar componentes altamente flexíveis (ex: Cards, Modais).

## Multi-módulo

O `pescou-frontend/` é único para todos os módulos (Comercial, Marketing, etc.). Organize rotas e componentes por domínio quando o escopo crescer (ex: `components/comercial/`, `pages/marketing/`).
