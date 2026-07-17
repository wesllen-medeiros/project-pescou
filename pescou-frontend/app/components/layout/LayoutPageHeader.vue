<script setup lang="ts">
defineProps<{
  voltarRotulo?: string
  voltarPara?: string
  titulo: string
  subtitulo?: string
}>()
</script>

<template>
  <header class="page-header">
    <NuxtLink
      v-if="voltarPara"
      :to="voltarPara"
      class="page-header__voltar"
    >
      ‹ {{ voltarRotulo ?? 'Processos' }}
    </NuxtLink>

    <h1 class="page-header__titulo">{{ titulo }}</h1>
    <p v-if="subtitulo" class="page-header__subtitulo">{{ subtitulo }}</p>
  </header>
</template>

<style scoped>
.page-header {
  margin-bottom: 1.75rem;
}

.page-header__voltar {
  display: inline-block;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
  color: #64748b;
  text-decoration: none;
  transition: color 0.2s;
}

.page-header__voltar:hover {
  color: var(--pescou-azul-escuro);
}

.page-header__titulo {
  margin: 0 0 0.35rem;
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--pescou-azul-escuro);
  letter-spacing: -0.02em;
}

.page-header__subtitulo {
  margin: 0;
  font-size: 0.95rem;
  color: #64748b;
}
</style>
