<script setup lang="ts">
import type { EstagioFunil, Lead } from '~/types/comercial'

definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

const { listarEstagios, listarLeads, moverLeadEstagio } = useComercial()
const { exibir } = useToast()

const carregando = ref(true)
const movendo = ref<string | null>(null)
const estagios = ref<EstagioFunil[]>([])
const leads = ref<Lead[]>([])

const leadsPorEstagio = computed(() => {
  const mapa = new Map<string, Lead[]>()
  for (const estagio of estagios.value) {
    mapa.set(estagio.id, [])
  }
  for (const lead of leads.value) {
    const lista = mapa.get(lead.estagioFunilId)
    if (lista) lista.push(lead)
  }
  return mapa
})

async function carregar() {
  carregando.value = true
  try {
    const [listaEstagios, listaLeads] = await Promise.all([
      listarEstagios(),
      listarLeads(),
    ])
    estagios.value = listaEstagios
    leads.value = listaLeads
  } catch {
    exibir('Não foi possível carregar o funil.', 'erro')
  } finally {
    carregando.value = false
  }
}

async function moverPara(lead: Lead, estagioId: string) {
  if (lead.estagioFunilId === estagioId) return

  movendo.value = lead.id
  try {
    await moverLeadEstagio(lead.id, estagioId)
    lead.estagioFunilId = estagioId
  } catch {
    exibir('Não foi possível mover o lead.', 'erro')
  } finally {
    movendo.value = null
  }
}

function aoSoltar(event: DragEvent, estagioId: string) {
  event.preventDefault()
  const leadId = event.dataTransfer?.getData('text/plain')
  if (!leadId) return

  const lead = leads.value.find((item) => item.id === leadId)
  if (!lead) return

  void moverPara(lead, estagioId).then(() => {
    exibir('Lead movido no funil.', 'sucesso')
  })
}

function permitirSoltar(event: DragEvent) {
  event.preventDefault()
}

function iniciarArraste(event: DragEvent, leadId: string) {
  event.dataTransfer?.setData('text/plain', leadId)
}

onMounted(carregar)
</script>

<template>
  <div class="pagina">
    <LayoutPageHeader
      voltar-para="/modulos"
      voltar-rotulo="Processos"
      titulo="Funil de Vendas"
      subtitulo="Arraste os cards entre os estágios do pipeline."
    />

    <p v-if="carregando" class="pagina__estado">Carregando funil...</p>

    <div v-else class="kanban">
      <section
        v-for="estagio in estagios"
        :key="estagio.id"
        class="coluna"
        @dragover="permitirSoltar"
        @drop="aoSoltar($event, estagio.id)"
      >
        <header class="coluna__header">
          <span
            class="coluna__cor"
            :style="{ background: estagio.cor ?? '#94a3b8' }"
          />
          <h2 class="coluna__titulo">{{ estagio.nome }}</h2>
          <span class="coluna__contagem">
            {{ leadsPorEstagio.get(estagio.id)?.length ?? 0 }}
          </span>
        </header>

        <div class="coluna__cards">
          <article
            v-for="lead in leadsPorEstagio.get(estagio.id) ?? []"
            :key="lead.id"
            class="card"
            draggable="true"
            :class="{ 'card--movendo': movendo === lead.id }"
            @dragstart="iniciarArraste($event, lead.id)"
          >
            <h3 class="card__titulo">{{ lead.nomeEmpresa }}</h3>
            <p v-if="lead.nomeContato" class="card__subtitulo">{{ lead.nomeContato }}</p>
            <p class="card__meta">{{ lead.origem.replace(/_/g, ' ') }}</p>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.pagina__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.pagina__titulo {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
}

.pagina__subtitulo {
  margin: 0;
  color: #64748b;
}

.pagina__estado {
  color: #64748b;
}

.kanban {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 1rem;
}

.coluna {
  min-width: 260px;
  max-width: 280px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.coluna__header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.coluna__cor {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.coluna__titulo {
  margin: 0;
  font-size: 0.95rem;
  flex: 1;
}

.coluna__contagem {
  background: #e2e8f0;
  color: #475569;
  border-radius: 999px;
  padding: 0.1rem 0.5rem;
  font-size: 0.75rem;
}

.coluna__cards {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 120px;
}

.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.85rem;
  cursor: grab;
  box-shadow: var(--sombra-card);
}

.card--movendo {
  opacity: 0.6;
}

.card__titulo {
  margin: 0 0 0.25rem;
  font-size: 0.95rem;
}

.card__subtitulo {
  margin: 0 0 0.35rem;
  color: #64748b;
  font-size: 0.85rem;
}

.card__meta {
  margin: 0;
  font-size: 0.75rem;
  color: #94a3b8;
  text-transform: capitalize;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  text-decoration: none;
  background: rgba(0, 82, 255, 0.08);
  color: var(--pescou-azul-escuro);
}
</style>
