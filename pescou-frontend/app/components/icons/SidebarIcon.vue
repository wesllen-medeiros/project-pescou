<script setup lang="ts">
const props = defineProps<{
  nome:
    | 'painel'
    | 'prospeccao'
    | 'leads'
    | 'funil'
    | 'integracoes'
    | 'dashboard'
    | 'processos'
}>()
</script>

<template>
  <svg
    class="sidebar-icon"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="props.nome === 'painel'">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </template>

    <template v-else-if="props.nome === 'prospeccao'">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </template>

    <template v-else-if="props.nome === 'leads'">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </template>

    <template v-else-if="props.nome === 'funil'">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </template>

    <template v-else-if="props.nome === 'integracoes'">
      <path d="M12 22v-5" />
      <path d="M9 8V2" />
      <path d="M15 8V2" />
      <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
    </template>

    <template v-else-if="props.nome === 'dashboard'">
      <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
      <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
      <path d="M12 3v6" />
    </template>

    <template v-else-if="props.nome === 'processos'">
      <path d="m15 18-6-6 6-6" />
    </template>
  </svg>
</template>

<style scoped>
.sidebar-icon {
  flex-shrink: 0;
}
</style>
