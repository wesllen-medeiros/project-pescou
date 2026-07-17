<script setup lang="ts">
import type { CategoriaComercial, EmpresaProspectada, RamoProspeccao } from '~/types/comercial'

definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

const {
  listarEmpresasProspectadas,
  listarTaxonomia,
  listarRamosProspeccao,
  enriquecerEmpresa,
  converterEmpresaEmLead,
  enriquecerLote,
  executarProspeccaoIa,
  importarEmpresasProspeccao,
} = useComercial()
const { exibir } = useToast()

const carregando = ref(true)
const processando = ref(false)
const empresas = ref<EmpresaProspectada[]>([])
const taxonomia = ref<CategoriaComercial[]>([])
const ramosDisponiveis = ref<RamoProspeccao[]>([])
const selecionadas = ref<Set<string>>(new Set())

const filtros = reactive({
  busca: '',
  categoria: '',
  subcategoria: '',
  ramo: '',
  tipoEmpresa: '',
  regiao: '',
  scoreFitMin: '',
  statusEnriquecimento: '',
})

const prospeccao = reactive({
  ramosIds: [] as string[],
  regiao: 'Brasil',
  quantidade: 20,
})

const filtroRamoTexto = ref('')

const statusRotulos: Record<string, string> = {
  pendente: 'Pendente',
  catalogo: 'Catálogo',
  processando: 'Processando',
  completo: 'Completo',
  parcial: 'Parcial',
  falha: 'Falha',
}

const ramosFiltrados = computed(() => {
  const q = filtroRamoTexto.value.trim().toLowerCase()
  if (!q) return ramosDisponiveis.value
  return ramosDisponiveis.value.filter(
    (r) =>
      r.nome.toLowerCase().includes(q) ||
      r.descricao.toLowerCase().includes(q) ||
      (r.grupo ?? '').toLowerCase().includes(q),
  )
})

const ramosPorGrupo = computed(() => {
  const mapa = new Map<string, RamoProspeccao[]>()
  for (const ramo of ramosFiltrados.value) {
    const g = ramo.grupo || 'Outros'
    if (!mapa.has(g)) mapa.set(g, [])
    mapa.get(g)!.push(ramo)
  }
  return [...mapa.entries()]
})

const filtrosAtivos = computed(() =>
  Boolean(
    filtros.busca ||
      filtros.categoria ||
      filtros.subcategoria ||
      filtros.ramo ||
      filtros.tipoEmpresa ||
      filtros.regiao ||
      filtros.scoreFitMin ||
      filtros.statusEnriquecimento,
  ),
)

const subcategoriasDisponiveis = computed(() => {
  if (!filtros.categoria) return []
  return taxonomia.value.find((c) => c.id === filtros.categoria)?.subcategorias ?? []
})

function limparFiltros() {
  filtros.busca = ''
  filtros.categoria = ''
  filtros.subcategoria = ''
  filtros.ramo = ''
  filtros.tipoEmpresa = ''
  filtros.regiao = ''
  filtros.scoreFitMin = ''
  filtros.statusEnriquecimento = ''
}

function montarQuery() {
  const query: Record<string, string> = {}
  if (filtros.busca) query.busca = filtros.busca
  if (filtros.categoria) query.categoria = filtros.categoria
  if (filtros.subcategoria) query.subcategoria = filtros.subcategoria
  if (filtros.ramo) query.ramo = filtros.ramo
  if (filtros.tipoEmpresa) query.tipoEmpresa = filtros.tipoEmpresa
  if (filtros.regiao) query.regiao = filtros.regiao
  if (filtros.scoreFitMin) query.scoreFitMin = filtros.scoreFitMin
  if (filtros.statusEnriquecimento) query.statusEnriquecimento = filtros.statusEnriquecimento
  return query
}

async function carregarDados() {
  carregando.value = true
  try {
    const lista = await listarEmpresasProspectadas(montarQuery())
    empresas.value = Array.isArray(lista) ? lista : []

    if (!taxonomia.value.length) {
      try {
        taxonomia.value = await listarTaxonomia()
      } catch {
        // taxonomia opcional
      }
    }

    if (!ramosDisponiveis.value.length) {
      try {
        ramosDisponiveis.value = await listarRamosProspeccao()
      } catch {
        // ramos opcional até backend atualizar
      }
    }
  } catch {
    empresas.value = []
    exibir('Não foi possível carregar o catálogo de prospecção.', 'erro')
  } finally {
    carregando.value = false
  }
}

function alternarRamo(id: string) {
  const idx = prospeccao.ramosIds.indexOf(id)
  if (idx >= 0) {
    prospeccao.ramosIds.splice(idx, 1)
  } else {
    prospeccao.ramosIds.push(id)
  }
}

function ramoSelecionado(id: string) {
  return prospeccao.ramosIds.includes(id)
}

function alternarSelecao(id: string) {
  if (selecionadas.value.has(id)) {
    selecionadas.value.delete(id)
  } else {
    selecionadas.value.add(id)
  }
}

async function executarEnriquecimento(id: string) {
  processando.value = true
  try {
    await enriquecerEmpresa(id)
    exibir('Empresa enriquecida.', 'sucesso')
    await carregarDados()
  } catch {
    exibir('Falha ao enriquecer empresa.', 'erro')
  } finally {
    processando.value = false
  }
}

async function converterLead(id: string) {
  processando.value = true
  try {
    await converterEmpresaEmLead(id)
    exibir('Lead criado a partir da empresa.', 'sucesso')
    await carregarDados()
  } catch {
    exibir('Não foi possível converter em lead.', 'erro')
  } finally {
    processando.value = false
  }
}

async function executarLote() {
  processando.value = true
  try {
    const resultado = await enriquecerLote(10, false)
    exibir(
      `Lote concluído: ${resultado.processados} processados, ${resultado.falhas} falhas.`,
      resultado.falhas ? 'alerta' : 'sucesso',
    )
    await carregarDados()
  } catch {
    exibir('Falha no enriquecimento em lote.', 'erro')
  } finally {
    processando.value = false
  }
}

async function buscarComIa() {
  if (!prospeccao.ramosIds.length) {
    exibir('Selecione ao menos um ramo (ex.: Mercados e Atacadistas).', 'erro')
    return
  }
  processando.value = true
  try {
    const resultado = await executarProspeccaoIa({
      ramosIds: [...prospeccao.ramosIds],
      regiao: prospeccao.regiao.trim() || undefined,
      quantidade: prospeccao.quantidade,
    })
    exibir(resultado.mensagem, 'sucesso')
    await carregarDados()
  } catch {
    exibir('Falha na prospecção.', 'erro')
  } finally {
    processando.value = false
  }
}

async function importarSelecionadas() {
  if (!selecionadas.value.size) {
    exibir('Selecione empresas para importar.', 'erro')
    return
  }
  processando.value = true
  try {
    const resultado = await importarEmpresasProspeccao([...selecionadas.value])
    exibir(`${resultado.importados} leads importados.`, 'sucesso')
    selecionadas.value.clear()
    await carregarDados()
  } catch {
    exibir('Falha ao importar empresas.', 'erro')
  } finally {
    processando.value = false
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
    void carregarDados()
  },
)

onMounted(carregarDados)
</script>

<template>
  <div class="pagina">
    <LayoutPageHeader
      voltar-para="/modulos"
      voltar-rotulo="Processos"
      titulo="Prospecção"
      subtitulo="Catálogo de empresas com enriquecimento, categorização e fit comercial."
    />

    <section class="painel-ia">
      <h2 class="painel-ia__titulo">Buscar empresas por ramo</h2>
      <p class="painel-ia__ajuda">
        Marque um ou mais tipos de negócio (ex.: <strong>Mercados</strong> +
        <strong>Atacadistas</strong>). Use o filtro para achar o cenário rápido.
      </p>

      <div class="ramos-toolbar">
        <input
          v-model="filtroRamoTexto"
          type="search"
          class="ramos-toolbar__busca"
          placeholder="Filtrar ramos… ex.: posto, clínica, moda"
        />
        <span v-if="prospeccao.ramosIds.length" class="ramos-toolbar__selecao">
          {{ prospeccao.ramosIds.length }} selecionado(s)
          <button type="button" class="ramos-toolbar__limpar" @click="prospeccao.ramosIds = []">
            Limpar
          </button>
        </span>
      </div>

      <div class="ramos-grupos">
        <div v-for="[grupo, itens] in ramosPorGrupo" :key="grupo" class="ramos-grupo">
          <h3 class="ramos-grupo__titulo">{{ grupo }}</h3>
          <div class="ramos">
            <button
              v-for="ramo in itens"
              :key="ramo.id"
              type="button"
              class="ramo-chip"
              :class="{ 'ramo-chip--ativo': ramoSelecionado(ramo.id) }"
              :title="ramo.descricao"
              @click="alternarRamo(ramo.id)"
            >
              {{ ramo.nome }}
            </button>
          </div>
        </div>
        <p v-if="!ramosPorGrupo.length" class="painel-ia__ajuda">Nenhum ramo com esse filtro.</p>
      </div>

      <div class="painel-ia__campos">
        <label class="campo">
          <span>Região</span>
          <input v-model="prospeccao.regiao" type="text" placeholder="Brasil ou UF (SP)" />
        </label>
        <label class="campo campo--curto">
          <span>Qtd.</span>
          <input v-model.number="prospeccao.quantidade" type="number" min="1" max="100" />
        </label>
        <button
          type="button"
          class="btn btn--primario"
          :disabled="processando || !prospeccao.ramosIds.length"
          @click="buscarComIa"
        >
          Buscar empresas
        </button>
      </div>
    </section>

    <div class="pagina__acoes-topo">
      <button type="button" class="btn btn--secundario" :disabled="processando" @click="executarLote">
        Enriquecer pendentes
      </button>
      <button
        type="button"
        class="btn btn--primario"
        :disabled="processando || !selecionadas.size"
        @click="importarSelecionadas"
      >
        Importar selecionadas ({{ selecionadas.size }})
      </button>
    </div>

    <div class="filtros">
      <input
        v-model="filtros.busca"
        type="search"
        class="filtros__busca"
        placeholder="Buscar empresa..."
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
      <input v-model="filtros.regiao" type="text" class="filtros__select" placeholder="Região" />
      <select v-model="filtros.scoreFitMin" class="filtros__select">
        <option value="">Qualquer fit</option>
        <option value="70">Fit alto (70+)</option>
        <option value="40">Fit médio (40+)</option>
      </select>
      <select v-model="filtros.statusEnriquecimento" class="filtros__select">
        <option value="">Todos status</option>
        <option value="pendente">Pendente</option>
        <option value="catalogo">Catálogo</option>
        <option value="processando">Processando</option>
        <option value="completo">Completo</option>
        <option value="parcial">Parcial</option>
        <option value="falha">Falha</option>
      </select>
      <button
        v-if="filtrosAtivos"
        type="button"
        class="btn btn--secundario btn--sm"
        @click="limparFiltros"
      >
        Limpar filtros
      </button>
    </div>

    <p v-if="!carregando && empresas.length" class="pagina__contador">
      {{ empresas.length }} empresa(s) no catálogo
    </p>

    <p v-if="carregando" class="pagina__estado">Carregando catálogo...</p>

    <div v-else-if="empresas.length" class="tabela-wrapper">
      <table class="tabela">
        <thead>
          <tr>
            <th />
            <th>Empresa</th>
            <th>Categoria / Ramo</th>
            <th>Fit</th>
            <th>Enriquecimento</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="empresa in empresas" :key="empresa.id">
            <td>
              <input
                type="checkbox"
                :checked="selecionadas.has(empresa.id)"
                :disabled="!!empresa.leadId"
                @change="alternarSelecao(empresa.id)"
              />
            </td>
            <td>
              <strong>{{ empresa.nome }}</strong>
              <p v-if="empresa.regiao" class="tabela__secundario">{{ empresa.regiao }}</p>
              <p v-if="empresa.justificativaFit" class="tabela__fit-texto">
                {{ empresa.justificativaFit }}
              </p>
            </td>
            <td>
              <span v-if="empresa.categoria" class="badge">{{ empresa.categoria }}</span>
              <p class="tabela__secundario">{{ empresa.ramo ?? '—' }}</p>
            </td>
            <td>
              <span class="fit" :class="classeFit(empresa.scoreFit)">
                {{ empresa.scoreFit ?? '—' }}
              </span>
            </td>
            <td>
              <span class="badge badge--status">{{ statusRotulos[empresa.statusEnriquecimento] ?? empresa.statusEnriquecimento }}</span>
            </td>
            <td class="tabela__acoes">
              <button
                type="button"
                class="btn btn--secundario btn--sm"
                :disabled="processando"
                @click="executarEnriquecimento(empresa.id)"
              >
                Enriquecer
              </button>
              <button
                v-if="!empresa.leadId"
                type="button"
                class="btn btn--primario btn--sm"
                :disabled="processando"
                @click="converterLead(empresa.id)"
              >
                → Lead
              </button>
              <span v-else class="tabela__secundario">Já é lead</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else class="pagina__estado">
      Nenhuma empresa no catálogo.
      <template v-if="filtrosAtivos">
        Tente <button type="button" class="link-btn" @click="limparFiltros">limpar os filtros</button>.
      </template>
      <template v-else>
        Use <strong>Buscar empresas</strong> acima e marque ramos
        (ex.: Mercados e supermercados + Atacadistas).
      </template>
    </p>
  </div>
</template>

<style scoped>
.painel-ia {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.25rem;
  margin-bottom: 1.25rem;
  box-shadow: var(--sombra-card);
}

.painel-ia__titulo {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.painel-ia__ajuda {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: #64748b;
  line-height: 1.45;
}

.ramos-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.ramos-toolbar__busca {
  flex: 1;
  min-width: 200px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0.55rem 0.75rem;
  font-size: 0.875rem;
}

.ramos-toolbar__selecao {
  font-size: 0.8125rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.ramos-toolbar__limpar {
  border: none;
  background: transparent;
  color: var(--pescou-azul-escuro, #0052ff);
  cursor: pointer;
  font-size: 0.8125rem;
  text-decoration: underline;
}

.ramos-grupos {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-bottom: 1rem;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 0.25rem;
}

.ramos-grupo__titulo {
  margin: 0 0 0.4rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #94a3b8;
}

.ramos {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.ramo-chip {
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  border-radius: 999px;
  padding: 0.4rem 0.85rem;
  font-size: 0.8125rem;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.ramo-chip:hover {
  border-color: var(--pescou-azul-claro, #40a9ff);
  color: var(--pescou-azul-escuro, #0052ff);
}

.ramo-chip--ativo {
  background: var(--pescou-azul-escuro, #0052ff);
  border-color: var(--pescou-azul-escuro, #0052ff);
  color: #fff;
}

.painel-ia__campos {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: flex-end;
}

.pagina__acoes-topo {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.pagina__estado {
  color: #64748b;
  line-height: 1.6;
}

.pagina__contador {
  margin: 0 0 0.75rem;
  font-size: 0.85rem;
  color: #64748b;
}

.link-btn {
  border: none;
  background: none;
  padding: 0;
  color: var(--pescou-azul-escuro);
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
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
  min-width: 200px;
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
  padding: 0.85rem 1rem;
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

.tabela__fit-texto {
  margin: 0.35rem 0 0;
  font-size: 0.78rem;
  color: #64748b;
  max-width: 280px;
}

.tabela__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: rgba(0, 82, 255, 0.08);
  color: var(--pescou-azul-escuro);
  font-size: 0.78rem;
}

.badge--status {
  background: rgba(100, 116, 139, 0.12);
  color: #475569;
}

.fit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.2rem;
  padding: 0.2rem 0.5rem;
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

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 160px;
}

.campo--curto {
  min-width: 80px;
}

.campo input {
  padding: 0.55rem 0.7rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 0.9rem;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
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
</style>
