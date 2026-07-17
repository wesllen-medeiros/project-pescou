<script setup lang="ts">
const { usuario, sair } = useAutenticacao()
const { moduloAtivo, limparModulo } = useModulo()
const { aberta, alternarSidebar } = useSidebar()

function handleSair() {
  sair()
}

function trocarModulo() {
  limparModulo()
  navigateTo('/modulos')
}
</script>

<template>
  <header class="topbar">
    <div class="topbar__inicio">
      <button
        type="button"
        class="topbar__toggle"
        :title="aberta ? 'Recolher menu' : 'Expandir menu'"
        :aria-expanded="aberta"
        aria-controls="app-sidebar"
        @click="alternarSidebar"
      >
        <svg
          v-if="aberta"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
        <svg
          v-else
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
        </svg>
      </button>

      <NuxtLink to="/modulos" class="topbar__marca" @click="limparModulo">
        <img src="/brand/sidebar.png" alt="Pescou" class="topbar__logo" />
      </NuxtLink>
    </div>

    <p v-if="usuario" class="topbar__boas-vindas">
      Bem-vindo,
      <span class="topbar__nome">{{ usuario.nome }}</span>
    </p>

    <div class="topbar__acoes">
      <span v-if="moduloAtivo" class="topbar__modulo">{{ moduloAtivo }}</span>

      <button
        type="button"
        class="topbar__icone"
        title="Trocar processo"
        @click="trocarModulo"
      >
        ⚙
      </button>

      <button type="button" class="topbar__sair" @click="handleSair">
        <span class="topbar__sair-icone">⎋</span>
        Sair
      </button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  min-height: var(--topbar-altura);
  padding: 0 2rem;
  background: #0a0a0a;
  color: #f1f5f9;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.topbar__inicio {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-shrink: 0;
}

.topbar__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  color: #cbd5e1;
  border: none;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.topbar__toggle:hover {
  background: rgba(64, 169, 255, 0.12);
  color: var(--pescou-azul-claro);
}

.topbar__marca {
  display: flex;
  align-items: center;
  text-decoration: none;
  flex-shrink: 0;
  margin-left: 0.25rem;
}

.topbar__logo {
  height: 52px;
  width: auto;
  max-width: 220px;
  object-fit: contain;
}

.topbar__boas-vindas {
  margin: 0;
  margin-left: auto;
  font-size: 1.1rem;
  color: #e2e8f0;
  white-space: nowrap;
}

.topbar__nome {
  color: var(--pescou-azul-claro);
  font-weight: 600;
}

.topbar__acoes {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.topbar__modulo {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
  padding: 0.4rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 999px;
}

.topbar__icone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  color: #cbd5e1;
  border: none;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1.15rem;
  transition: background 0.2s, color 0.2s;
}

.topbar__icone:hover {
  background: rgba(64, 169, 255, 0.12);
  color: var(--pescou-azul-claro);
}

.topbar__sair {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1.25rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: transparent;
  color: #e2e8f0;
  font-size: 0.95rem;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.topbar__sair:hover {
  border-color: var(--pescou-azul-claro);
  color: var(--pescou-azul-claro);
}

.topbar__sair-icone {
  font-size: 1rem;
}
</style>
