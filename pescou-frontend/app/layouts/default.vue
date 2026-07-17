<template>
  <div class="layout-app">
    <LayoutAppTopbar />
    <div class="layout-app__corpo">
      <LayoutAppSidebar />
      <main class="layout-app__conteudo">
        <slot />
      </main>
    </div>
    <UiAppToast />
  </div>
</template>

<style scoped>
.layout-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout-app__corpo {
  display: flex;
  flex: 1;
  min-height: 0;
}

.layout-app__conteudo {
  flex: 1;
  padding: 1.75rem 2rem 2rem;
  overflow-x: auto;
  background: var(--fundo-pagina);
}
</style>
