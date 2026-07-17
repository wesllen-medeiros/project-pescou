<script setup lang="ts">
import {
  filtrarModulosVisiveis,
  type ModuloConfig,
} from '~/types/modulos'

definePageMeta({
  middleware: 'auth',
})

const { usuario } = useAutenticacao()
const { limparModulo, selecionarModulo } = useModulo()
const { exibir } = useToast()

onMounted(() => {
  limparModulo()
})

const modulosVisiveis = computed(() => {
  if (!usuario.value) return []
  return filtrarModulosVisiveis(
    usuario.value.papel,
    usuario.value.modulosHabilitados,
  )
})

function acessarModulo(modulo: ModuloConfig) {
  if (modulo.emBreve) {
    exibir('Este módulo estará disponível em breve.', 'alerta')
    return
  }

  selecionarModulo(modulo.id)
  navigateTo(modulo.rota)
}
</script>

<template>
  <div class="gerenciador">
    <header class="gerenciador__header">
      <h1 class="gerenciador__titulo">Gerenciador de Processos</h1>
      <p class="gerenciador__subtitulo">
        Selecione um fluxo de trabalho para iniciar.
      </p>
    </header>

    <div class="gerenciador__grid">
      <button
        v-for="modulo in modulosVisiveis"
        :key="modulo.id"
        type="button"
        class="processo-card"
        :class="{
          'processo-card--desabilitado': modulo.emBreve,
          [`processo-card--icone-${modulo.corIcone}`]: true,
        }"
        @click="acessarModulo(modulo)"
      >
        <span class="processo-card__icone-box">
          <span class="processo-card__icone">{{ modulo.icone }}</span>
        </span>

        <h2 class="processo-card__nome">{{ modulo.nome }}</h2>
        <p class="processo-card__tag">{{ modulo.subtitulo }}</p>
        <p class="processo-card__descricao">{{ modulo.descricao }}</p>

        <span v-if="modulo.emBreve" class="processo-card__badge">Em breve</span>
      </button>
    </div>

    <p v-if="!modulosVisiveis.length" class="gerenciador__vazio">
      Nenhum processo disponível para o seu perfil.
    </p>
  </div>
</template>

<style scoped>
.gerenciador {
  width: 100%;
}

.gerenciador__header {
  margin-bottom: 2rem;
}

.gerenciador__titulo {
  margin: 0 0 0.4rem;
  font-size: 1.85rem;
  font-weight: 700;
  color: var(--pescou-azul-escuro);
  letter-spacing: -0.02em;
}

.gerenciador__subtitulo {
  margin: 0;
  font-size: 0.95rem;
  color: #64748b;
}

.gerenciador__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.25rem;
}

.processo-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  min-height: 220px;
  padding: 1.35rem 1.25rem;
  border: 1px solid #e8edf3;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    transform 0.2s;
}

.processo-card:hover:not(.processo-card--desabilitado) {
  border-color: rgba(0, 82, 255, 0.25);
  box-shadow: 0 8px 24px rgba(0, 82, 255, 0.1);
  transform: translateY(-2px);
}

.processo-card--desabilitado {
  opacity: 0.55;
  cursor: not-allowed;
  filter: grayscale(0.15);
}

.processo-card__icone-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 10px;
  margin-bottom: 0.35rem;
}

.processo-card--icone-azul .processo-card__icone-box {
  background: rgba(0, 82, 255, 0.1);
  color: var(--pescou-azul-escuro);
}

.processo-card--icone-accent .processo-card__icone-box {
  background: rgba(0, 216, 255, 0.12);
  color: #0891b2;
}

.processo-card--icone-escuro .processo-card__icone-box {
  background: rgba(64, 169, 255, 0.15);
  color: var(--pescou-azul-claro);
}

.processo-card__icone {
  font-size: 1.15rem;
  line-height: 1;
}

.processo-card__nome {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--pescou-azul-escuro);
}

.processo-card__tag {
  margin: 0;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #94a3b8;
}

.processo-card__descricao {
  margin: 0.25rem 0 0;
  font-size: 0.82rem;
  line-height: 1.55;
  color: #64748b;
  flex: 1;
}

.processo-card__badge {
  margin-top: 0.35rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.gerenciador__vazio {
  color: #64748b;
}
</style>
