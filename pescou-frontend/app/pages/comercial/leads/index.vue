<script setup lang="ts">
import type { CategoriaComercial, Lead } from '~/types/comercial'

definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

const { listarLeads, criarLead, enriquecerLead, listarTaxonomia } = useComercial()
const { exibir } = useToast()

const carregando = ref(true)
const salvando = ref(false)
const enriquecendoId = ref<string | null>(null)
const leads = ref<Lead[]>([])
const taxonomia = ref<CategoriaComercial[]>([])
const modalAberto = ref(false)

const filtros = reactive({
  busca: '',
  categoria: '',
  subcategoria: '',
  ramo: '',
  scoreFitMin: '',
  statusEnriquecimento: '',
})

const formulario = reactive({
  nomeEmpresa: '',
  nomeContato: '',
  email: '',
  telefone: '',
  origem: 'inbound',
})

const origemRotulos: Record<string, string> = {
  inbound: 'Inbound',
  outbound: 'Outbound',
  prospeccao_ia: 'Prospecção IA',
}

const statusRotulos: Record<string, string> = {
  pendente: 'Pendente',
  processando: 'Processando',
  completo: 'Completo',
  parcial: 'Parcial',
  falha: 'Falha',
}

const subcategoriasDisponiveis = computed(() => {
  if (!filtros.categoria) return []
  return taxonomia.value.find((c) => c.id === filtros.categoria)?.subcategorias ?? []
})

function montarQuery() {
  const query: Record<string, string> = {}
  if (filtros.busca) query.busca = filtros.busca
  if (filtros.categoria) query.categoria = filtros.categoria
  if (filtros.subcategoria) query.subcategoria = filtros.subcategoria
  if (filtros.ramo) query.ramo = filtros.ramo
  if (filtros.scoreFitMin) query.scoreFitMin = filtros.scoreFitMin
  if (filtros.statusEnriquecimento) query.statusEnriquecimento = filtros.statusEnriquecimento
  return query
}

async function carregarLeads() {
  carregando.value = true
  try {
    const [lista, cats] = await Promise.all([
      listarLeads(montarQuery()),
      taxonomia.value.length ? Promise.resolve(taxonomia.value) : listarTaxonomia(),
    ])
    leads.value = lista
    if (!taxonomia.value.length) taxonomia.value = cats
  } catch {
    exibir('Não foi possível carregar os leads.', 'erro')
  } finally {
    carregando.value = false
  }
}

function abrirModal() {
  formulario.nomeEmpresa = ''
  formulario.nomeContato = ''
  formulario.email = ''
  formulario.telefone = ''
  formulario.origem = 'inbound'
  modalAberto.value = true
}

async function salvarLead() {
  if (!formulario.nomeEmpresa.trim()) {
    exibir('Informe o nome da empresa.', 'erro')
    return
  }

  salvando.value = true
  try {
    await criarLead({
      nomeEmpresa: formulario.nomeEmpresa.trim(),
      nomeContato: formulario.nomeContato.trim() || undefined,
      email: formulario.email.trim() || undefined,
      telefone: formulario.telefone.trim() || undefined,
      origem: formulario.origem,
    })
    exibir('Lead criado com sucesso.', 'sucesso')
    modalAberto.value = false
    await carregarLeads()
  } catch {
    exibir('Não foi possível criar o lead.', 'erro')
  } finally {
    salvando.value = false
  }
}

async function reenriquecer(leadId: string) {
  enriquecendoId.value = leadId
  try {
    await enriquecerLead(leadId)
    exibir('Lead reenriquecido.', 'sucesso')
    await carregarLeads()
  } catch {
    exibir('Falha ao enriquecer lead.', 'erro')
  } finally {
    enriquecendoId.value = null
  }
}

function classeFit(score: number | null) {
  if (score === null) return 'fit--neutro'
  if (score >= 70) return 'fit--alto'
  if (score >= 40) return 'fit--medio'
  return 'fit--baixo'
}

watch(
  () => ({ ...filtros }),
  () => {
    void carregarLeads()
  },
)

onMounted(carregarLeads)
</script>

<template>
  <div class="pagina">
    <LayoutPageHeader
      voltar-para="/modulos"
      voltar-rotulo="Processos"
      titulo="Leads"
      subtitulo="Lista e cadastro de leads com categorização e fit comercial."
    />

    <div class="pagina__acoes-topo">
      <NuxtLink to="/comercial/prospeccao" class="btn btn--secundario">Prospecção</NuxtLink>
      <NuxtLink to="/comercial/funil" class="btn btn--secundario">Funil</NuxtLink>
      <button type="button" class="btn btn--primario" @click="abrirModal">
        Novo lead
      </button>
    </div>

    <div class="filtros">
      <input
        v-model="filtros.busca"
        type="search"
        class="filtros__busca"
        placeholder="Buscar por empresa, contato ou e-mail..."
      />
      <select v-model="filtros.categoria" class="filtros__select">
        <option value="">Todas categorias</option>
        <option v-for="cat in taxonomia" :key="cat.id" :value="cat.id">
          {{ cat.nome }}
        </option>
      </select>
      <select v-model="filtros.subcategoria" class="filtros__select">
        <option value="">Todas subcategorias</option>
        <option v-for="sub in subcategoriasDisponiveis" :key="sub.id" :value="sub.id">
          {{ sub.nome }}
        </option>
      </select>
      <input v-model="filtros.ramo" type="text" class="filtros__select" placeholder="Ramo" />
      <select v-model="filtros.scoreFitMin" class="filtros__select">
        <option value="">Qualquer fit</option>
        <option value="70">Fit alto (70+)</option>
        <option value="40">Fit médio (40+)</option>
      </select>
      <select v-model="filtros.statusEnriquecimento" class="filtros__select">
        <option value="">Todos status</option>
        <option value="pendente">Pendente</option>
        <option value="completo">Completo</option>
        <option value="parcial">Parcial</option>
      </select>
    </div>

    <p v-if="carregando" class="pagina__estado">Carregando leads...</p>

    <div v-else-if="leads.length" class="tabela-wrapper">
      <table class="tabela">
        <thead>
          <tr>
            <th>Empresa</th>
            <th>Categoria / Ramo</th>
            <th>Fit</th>
            <th>Origem</th>
            <th>Estágio</th>
            <th>Enriquecimento</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="lead in leads" :key="lead.id">
            <td>
              <strong>{{ lead.nomeEmpresa }}</strong>
              <p v-if="lead.email" class="tabela__secundario">{{ lead.email }}</p>
            </td>
            <td>
              <span v-if="lead.categoria" class="badge">{{ lead.categoria }}</span>
              <p class="tabela__secundario">{{ lead.ramo ?? '—' }}</p>
            </td>
            <td>
              <span class="fit" :class="classeFit(lead.scoreFit)">
                {{ lead.scoreFit ?? '—' }}
              </span>
            </td>
            <td>
              <span class="badge">{{ origemRotulos[lead.origem] ?? lead.origem }}</span>
            </td>
            <td>{{ lead.estagioFunil?.nome ?? '—' }}</td>
            <td class="tabela__capitalize">
              {{ statusRotulos[lead.statusEnriquecimento] ?? lead.statusEnriquecimento }}
            </td>
            <td>
              <button
                type="button"
                class="btn btn--secundario btn--sm"
                :disabled="enriquecendoId === lead.id"
                @click="reenriquecer(lead.id)"
              >
                {{ enriquecendoId === lead.id ? '...' : 'Reenriquecer' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else class="pagina__estado">Nenhum lead encontrado.</p>

    <div v-if="modalAberto" class="modal" @click.self="modalAberto = false">
      <form class="modal__conteudo" @submit.prevent="salvarLead">
        <h2 class="modal__titulo">Novo lead</h2>

        <label class="campo">
          <span>Empresa *</span>
          <input v-model="formulario.nomeEmpresa" type="text" required />
        </label>

        <label class="campo">
          <span>Contato</span>
          <input v-model="formulario.nomeContato" type="text" />
        </label>

        <label class="campo">
          <span>E-mail</span>
          <input v-model="formulario.email" type="email" />
        </label>

        <label class="campo">
          <span>Telefone</span>
          <input v-model="formulario.telefone" type="text" />
        </label>

        <label class="campo">
          <span>Origem</span>
          <select v-model="formulario.origem">
            <option value="inbound">Inbound</option>
            <option value="outbound">Outbound</option>
            <option value="prospeccao_ia">Prospecção IA</option>
          </select>
        </label>

        <div class="modal__acoes">
          <button type="button" class="btn btn--secundario" @click="modalAberto = false">
            Cancelar
          </button>
          <button type="submit" class="btn btn--primario" :disabled="salvando">
            {{ salvando ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.pagina__acoes-topo {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.pagina__estado {
  color: #64748b;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1rem;
}

.filtros__busca,
.filtros__select {
  padding: 0.55rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
  min-width: 140px;
}

.filtros__busca {
  flex: 1;
  min-width: 220px;
}

.tabela-wrapper {
  overflow-x: auto;
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: var(--sombra-card);
}

.tabela {
  width: 100%;
  border-collapse: collapse;
}

.tabela th,
.tabela td {
  padding: 0.9rem 1rem;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: top;
}

.tabela th {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #94a3b8;
}

.tabela__secundario {
  margin: 0.15rem 0 0;
  font-size: 0.8rem;
  color: #94a3b8;
}

.tabela__capitalize {
  text-transform: capitalize;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: rgba(0, 82, 255, 0.08);
  color: var(--pescou-azul-escuro);
  font-size: 0.8rem;
}

.fit {
  display: inline-flex;
  min-width: 2rem;
  padding: 0.2rem 0.45rem;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
}

.fit--alto {
  background: rgba(34, 197, 94, 0.15);
  color: #15803d;
}

.fit--medio {
  background: rgba(234, 179, 8, 0.15);
  color: #a16207;
}

.fit--baixo {
  background: rgba(239, 68, 68, 0.12);
  color: #b91c1c;
}

.fit--neutro {
  background: #f1f5f9;
  color: #64748b;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}

.btn--sm {
  padding: 0.35rem 0.65rem;
  font-size: 0.8rem;
}

.btn--primario {
  background: var(--pescou-azul-escuro);
  color: #fff;
}

.btn--secundario {
  background: rgba(0, 82, 255, 0.08);
  color: var(--pescou-azul-escuro);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 50;
}

.modal__conteudo {
  width: 100%;
  max-width: 480px;
  background: #fff;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal__titulo {
  margin: 0;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.campo input,
.campo select {
  padding: 0.65rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
}

.modal__acoes {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
</style>
