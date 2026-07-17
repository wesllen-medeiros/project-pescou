<template>
  <div class="layout-auth">
    <slot />
    <UiAppToast />
  </div>
</template>

<style scoped>
.layout-auth {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--pescou-fundo-escuro);
  padding: 1.5rem;
}
</style>
