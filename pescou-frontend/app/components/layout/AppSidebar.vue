<script setup lang="ts">
import SidebarIcon from '~/components/icons/SidebarIcon.vue'

type IconeSidebar =
  | 'painel'
  | 'prospeccao'
  | 'leads'
  | 'funil'
  | 'integracoes'
  | 'dashboard'
  | 'processos'

interface ItemMenu {
  rotulo: string
  rota: string
  icone: IconeSidebar
}

const route = useRoute()
const { usuario } = useAutenticacao()
const { moduloAtivo, limparModulo } = useModulo()
const { aberta } = useSidebar()

const menuComercial: ItemMenu[] = [
  { rotulo: 'Painel', rota: '/comercial/analytics', icone: 'painel' },
  { rotulo: 'Prospecção', rota: '/comercial/prospeccao', icone: 'prospeccao' },
  { rotulo: 'Leads', rota: '/comercial/leads', icone: 'leads' },
  { rotulo: 'Funil de Vendas', rota: '/comercial/funil', icone: 'funil' },
  {
    rotulo: 'Integrações',
    rota: '/comercial/integracoes',
    icone: 'integracoes',
  },
]

const exibirMenuModulo = computed(
  () => moduloAtivo.value && route.path !== '/modulos',
)

function trocarProcesso() {
  limparModulo()
  navigateTo('/modulos')
}
</script>

<template>
  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ 'sidebar--recolhida': !aberta }"
  >
    <nav class="sidebar__nav">
      <template v-if="exibirMenuModulo && moduloAtivo === 'comercial'">
        <p v-if="aberta" class="sidebar__grupo-titulo">Comercial</p>
        <NuxtLink
          v-for="item in menuComercial"
          :key="item.rota"
          :to="item.rota"
          class="sidebar__item"
          active-class="sidebar__item--ativo"
          :title="aberta ? undefined : item.rotulo"
        >
          <SidebarIcon :nome="item.icone" class="sidebar__item-icone" />
          <span v-if="aberta" class="sidebar__item-texto">{{ item.rotulo }}</span>
        </NuxtLink>
      </template>

      <template v-else-if="exibirMenuModulo && moduloAtivo === 'plataforma'">
        <p v-if="aberta" class="sidebar__grupo-titulo">Plataforma</p>
        <NuxtLink
          to="/"
          class="sidebar__item"
          active-class="sidebar__item--ativo"
          :title="aberta ? undefined : 'Dashboard'"
        >
          <SidebarIcon nome="dashboard" class="sidebar__item-icone" />
          <span v-if="aberta" class="sidebar__item-texto">Dashboard</span>
        </NuxtLink>
      </template>

      <p v-else-if="aberta" class="sidebar__grupo-titulo">Processos</p>
    </nav>

    <div class="sidebar__rodape">
      <button
        v-if="exibirMenuModulo"
        type="button"
        class="sidebar__rodape-btn"
        :title="aberta ? undefined : 'Trocar módulo'"
        @click="trocarProcesso"
      >
        <SidebarIcon nome="processos" class="sidebar__rodape-icone" />
        <span v-if="aberta" class="sidebar__rodape-texto">
          <strong>Processos</strong>
          <small>Trocar módulo</small>
        </span>
      </button>

      <div v-if="usuario" class="sidebar__usuario">
        <span class="sidebar__usuario-iniciais">
          {{ usuario.nome.charAt(0) }}
        </span>
        <span v-if="aberta" class="sidebar__usuario-info">
          <strong>{{ usuario.nome }}</strong>
          <small>{{ usuario.papel.replace(/_/g, ' ') }}</small>
        </span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: var(--sidebar-largura);
  min-height: 100%;
  background: var(--pescou-fundo-escuro);
  color: #cbd5e1;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 0.85rem 1rem;
  flex-shrink: 0;
  border-right: 1px solid rgba(148, 163, 184, 0.08);
  transition: width 0.25s ease, padding 0.25s ease;
  overflow: hidden;
}

.sidebar--recolhida {
  width: var(--sidebar-largura-recolhida);
  padding-left: 0.65rem;
  padding-right: 0.65rem;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  flex: 1;
  padding: 0 0.35rem;
}

.sidebar--recolhida .sidebar__nav {
  padding: 0;
}

.sidebar__grupo-titulo {
  margin: 0 0 0.65rem;
  padding: 0 0.85rem;
  font-size: 0.68rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #64748b;
}

.sidebar__item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.9rem;
  transition: background 0.2s, color 0.2s;
}

.sidebar--recolhida .sidebar__item {
  justify-content: center;
  padding: 0.7rem;
  gap: 0;
}

.sidebar__item:hover {
  background: rgba(64, 169, 255, 0.1);
  color: var(--pescou-azul-claro);
}

.sidebar__item--ativo {
  background: rgba(0, 82, 255, 0.22);
  color: var(--pescou-azul-claro);
  font-weight: 500;
}

.sidebar__item-icone {
  flex-shrink: 0;
}

.sidebar__item-texto {
  flex: 1;
  white-space: nowrap;
}

.sidebar__rodape {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.sidebar__rodape-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 0.85rem;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.5);
  color: #cbd5e1;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s, background 0.2s;
}

.sidebar--recolhida .sidebar__rodape-btn {
  justify-content: center;
  padding: 0.75rem;
  gap: 0;
}

.sidebar__rodape-btn:hover {
  border-color: rgba(64, 169, 255, 0.35);
  background: rgba(0, 82, 255, 0.12);
}

.sidebar__rodape-icone {
  color: var(--pescou-azul-claro);
}

.sidebar__rodape-texto {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.sidebar__rodape-texto strong {
  font-size: 0.85rem;
}

.sidebar__rodape-texto small {
  font-size: 0.72rem;
  color: #64748b;
}

.sidebar__usuario {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.5rem 0.85rem;
}

.sidebar--recolhida .sidebar__usuario {
  justify-content: center;
  padding: 0.5rem;
}

.sidebar__usuario-iniciais {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 8px;
  background: rgba(0, 82, 255, 0.25);
  color: var(--pescou-azul-claro);
  font-size: 0.85rem;
  font-weight: 600;
  flex-shrink: 0;
}

.sidebar__usuario-info {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.sidebar__usuario-info strong {
  font-size: 0.8rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar__usuario-info small {
  font-size: 0.68rem;
  color: #64748b;
  text-transform: capitalize;
}
</style>
