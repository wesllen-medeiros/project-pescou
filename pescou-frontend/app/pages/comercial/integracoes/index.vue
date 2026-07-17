<script setup lang="ts">
import type { ConexaoMeta } from '~/types/comercial'

definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

const { usuario } = useAutenticacao()
const {
  obterStatusMeta,
  obterUrlOAuthMeta,
  desconectarMeta,
  conectarMetaManual,
} = useComercial()
const { exibir } = useToast()

const carregando = ref(true)
const processando = ref(false)
const exibirManual = ref(false)
const conexao = ref<ConexaoMeta | null>(null)

const formularioManual = reactive({
  accessToken: '',
  metaPageId: '',
  metaAdAccountId: '',
})

const podeGerenciar = computed(() => {
  const papel = usuario.value?.papel
  return papel === 'admin_tenant' || papel === 'gestor_comercial'
})

const redirectUriExemplo = computed(() => {
  if (import.meta.client) {
    return `${window.location.origin}/comercial/integracoes/meta/callback`
  }
  return 'http://localhost:3000/comercial/integracoes/meta/callback'
})

const statusRotulos: Record<string, string> = {
  pendente: 'Pendente',
  conectado: 'Conectado',
  expirado: 'Expirado',
  revogado: 'Revogado',
}

const statusClasses: Record<string, string> = {
  pendente: 'status--pendente',
  conectado: 'status--conectado',
  expirado: 'status--alerta',
  revogado: 'status--alerta',
}

async function carregarStatus() {
  carregando.value = true
  try {
    conexao.value = await obterStatusMeta()
  } catch {
    exibir('Não foi possível carregar o status da integração Meta.', 'erro')
  } finally {
    carregando.value = false
  }
}

async function iniciarOAuth() {
  processando.value = true
  try {
    const resposta = await obterUrlOAuthMeta()
    if (!resposta.url) {
      exibir(
        resposta.mensagem ?? 'META_APP_ID não configurado no servidor.',
        'erro',
      )
      return
    }
    window.location.href = resposta.url
  } catch {
    exibir('Não foi possível iniciar a conexão com a Meta.', 'erro')
  } finally {
    processando.value = false
  }
}

async function desconectar() {
  if (!confirm('Desconectar a conta Meta deste tenant?')) return

  processando.value = true
  try {
    conexao.value = await desconectarMeta()
    exibir('Conta Meta desconectada.', 'sucesso')
  } catch {
    exibir('Não foi possível desconectar.', 'erro')
  } finally {
    processando.value = false
  }
}

async function conectarManual() {
  if (!formularioManual.accessToken.trim()) {
    exibir('Informe o access token.', 'erro')
    return
  }

  processando.value = true
  try {
    conexao.value = await conectarMetaManual({
      accessToken: formularioManual.accessToken.trim(),
      metaPageId: formularioManual.metaPageId.trim() || undefined,
      metaAdAccountId: formularioManual.metaAdAccountId.trim() || undefined,
    })
    exibir('Token Meta salvo com sucesso.', 'sucesso')
    formularioManual.accessToken = ''
  } catch {
    exibir('Falha ao salvar token. Verifique permissões e dados.', 'erro')
  } finally {
    processando.value = false
  }
}

function formatarData(valor: string | null) {
  if (!valor) return '—'
  return new Date(valor).toLocaleString('pt-BR')
}

onMounted(carregarStatus)
</script>

<template>
  <div class="pagina">
    <LayoutPageHeader
      voltar-para="/modulos"
      voltar-rotulo="Processos"
      titulo="Integrações"
      subtitulo="Conecte a conta Meta do tenant para Lead Ads e enriquecimento de páginas."
    />

    <p v-if="carregando" class="pagina__estado">Carregando...</p>

    <template v-else>
      <article class="card">
        <div class="card__cabecalho">
          <div>
            <h2 class="card__titulo">Meta (Facebook / Instagram)</h2>
            <p class="card__subtitulo">
              OAuth por tenant — dados de páginas e formulários de Lead Ads.
            </p>
          </div>
          <span
            class="status"
            :class="statusClasses[conexao?.status ?? 'pendente']"
          >
            {{ statusRotulos[conexao?.status ?? 'pendente'] ?? conexao?.status }}
          </span>
        </div>

        <dl class="detalhes">
          <div class="detalhes__item">
            <dt>Página Meta</dt>
            <dd>{{ conexao?.metaPageId ?? '—' }}</dd>
          </div>
          <div class="detalhes__item">
            <dt>Conta de anúncios</dt>
            <dd>{{ conexao?.metaAdAccountId ?? '—' }}</dd>
          </div>
          <div class="detalhes__item">
            <dt>Token expira em</dt>
            <dd>{{ formatarData(conexao?.expiraEm ?? null) }}</dd>
          </div>
        </dl>

        <div v-if="podeGerenciar" class="card__acoes">
          <button
            v-if="!conexao?.conectado"
            type="button"
            class="btn btn--primario"
            :disabled="processando"
            @click="iniciarOAuth"
          >
            Conectar com Meta
          </button>
          <button
            v-else
            type="button"
            class="btn btn--secundario"
            :disabled="processando"
            @click="desconectar"
          >
            Desconectar
          </button>
          <button
            type="button"
            class="btn btn--secundario"
            @click="exibirManual = !exibirManual"
          >
            {{ exibirManual ? 'Ocultar' : 'Token manual (dev)' }}
          </button>
        </div>

        <p v-else class="card__aviso">
          Apenas gestores comerciais ou administradores do tenant podem conectar a Meta.
        </p>

        <form
          v-if="exibirManual && podeGerenciar"
          class="manual"
          @submit.prevent="conectarManual"
        >
          <p class="manual__texto">
            Para testes em desenvolvimento: cole um access token gerado no
            <a
              href="https://developers.facebook.com/tools/explorer/"
              target="_blank"
              rel="noopener noreferrer"
            >Graph API Explorer</a>.
          </p>
          <label class="campo">
            <span>Access token *</span>
            <input
              v-model="formularioManual.accessToken"
              type="password"
              autocomplete="off"
              placeholder="EAAG..."
            />
          </label>
          <label class="campo">
            <span>ID da página (opcional)</span>
            <input v-model="formularioManual.metaPageId" type="text" />
          </label>
          <label class="campo">
            <span>ID conta de anúncios (opcional)</span>
            <input v-model="formularioManual.metaAdAccountId" type="text" />
          </label>
          <button type="submit" class="btn btn--primario" :disabled="processando">
            Salvar token
          </button>
        </form>
      </article>

      <article class="card card--info">
        <h3 class="card__titulo">Como configurar o app Meta</h3>
        <ol class="lista-passos">
          <li>
            Crie um app em
            <a
              href="https://developers.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
            >developers.facebook.com</a>
            e copie <strong>App ID</strong> e <strong>App Secret</strong>.
          </li>
          <li>
            No backend, configure <code>META_APP_ID</code>, <code>META_APP_SECRET</code>
            e <code>META_OAUTH_REDIRECT_URI</code> apontando para:
            <code>{{ redirectUriExemplo }}</code>
          </li>
          <li>
            Adicione o redirect URI acima em <strong>Facebook Login → URIs de redirecionamento OAuth válidos</strong>.
          </li>
          <li>
            Permissões usadas: <code>pages_show_list</code>,
            <code>pages_read_engagement</code>, <code>leads_retrieval</code>.
          </li>
          <li>
            Em modo desenvolvimento, adicione seu usuário como testador do app Meta.
          </li>
        </ol>
      </article>
    </template>
  </div>
</template>

<style scoped>
.pagina__estado {
  color: #64748b;
}

.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.25rem;
  box-shadow: var(--sombra-card);
}

.card--info {
  background: #f8fafc;
}

.card__cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.card__titulo {
  margin: 0 0 0.35rem;
  font-size: 1.1rem;
  color: var(--pescou-azul-escuro);
}

.card__subtitulo {
  margin: 0;
  font-size: 0.88rem;
  color: #64748b;
}

.card__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.25rem;
}

.card__aviso {
  margin: 1rem 0 0;
  font-size: 0.88rem;
  color: #64748b;
}

.status {
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.status--pendente {
  background: #f1f5f9;
  color: #64748b;
}

.status--conectado {
  background: rgba(34, 197, 94, 0.15);
  color: #15803d;
}

.status--alerta {
  background: rgba(234, 179, 8, 0.15);
  color: #a16207;
}

.detalhes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin: 0;
}

.detalhes__item dt {
  margin: 0 0 0.2rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
}

.detalhes__item dd {
  margin: 0;
  font-size: 0.95rem;
  color: #0f172a;
  word-break: break-all;
}

.manual {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.manual__texto {
  margin: 0;
  font-size: 0.85rem;
  color: #64748b;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.campo span {
  font-size: 0.85rem;
  color: #475569;
}

.campo input {
  padding: 0.65rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
}

.lista-passos {
  margin: 0.75rem 0 0;
  padding-left: 1.25rem;
  color: #475569;
  font-size: 0.9rem;
  line-height: 1.7;
}

.lista-passos code {
  font-size: 0.82rem;
  background: #e2e8f0;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.65rem 1.1rem;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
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
