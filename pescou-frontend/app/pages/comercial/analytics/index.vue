<script setup lang="ts">
import type { ResumoComercial } from '~/types/comercial'

definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
})

const { obterResumo } = useComercial()
const { exibir } = useToast()

const carregando = ref(true)
const resumo = ref<ResumoComercial | null>(null)

const origemRotulos: Record<string, string> = {
  inbound: 'Inbound',
  outbound: 'Outbound',
  prospeccao_ia: 'Prospecção IA',
}

const qualificacaoRotulos: Record<string, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  rejeitado: 'Rejeitado',
}

onMounted(async () => {
  try {
    resumo.value = await obterResumo()
  } catch {
    exibir('Não foi possível carregar o resumo comercial.', 'erro')
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <div class="pagina">
    <LayoutPageHeader
      voltar-para="/modulos"
      voltar-rotulo="Processos"
      titulo="Painel Comercial"
      subtitulo="Visão analítica do funil e qualificação de leads."
    />

    <p v-if="carregando" class="pagina__estado">Carregando...</p>

    <template v-else-if="resumo">
      <section class="metricas">
        <article class="metrica">
          <span class="metrica__valor">{{ resumo.totalLeads }}</span>
          <span class="metrica__rotulo">Total de leads</span>
        </article>
        <article class="metrica">
          <span class="metrica__valor">{{ resumo.followUpsPendentes }}</span>
          <span class="metrica__rotulo">Follow-ups pendentes</span>
        </article>
      </section>

      <section class="grid">
        <article class="card">
          <h2 class="card__titulo">Leads por estágio</h2>
          <ul v-if="resumo.leadsPorEstagio.length" class="lista">
            <li
              v-for="item in resumo.leadsPorEstagio"
              :key="item.estagioId"
              class="lista__item"
            >
              <span
                class="lista__cor"
                :style="{ background: item.cor ?? '#94a3b8' }"
              />
              <span class="lista__nome">{{ item.estagioNome }}</span>
              <strong class="lista__total">{{ item.total }}</strong>
            </li>
          </ul>
          <p v-else class="card__vazio">Nenhum lead no funil ainda.</p>
        </article>

        <article class="card">
          <h2 class="card__titulo">Por origem</h2>
          <ul class="lista">
            <li
              v-for="(total, chave) in resumo.leadsPorOrigem"
              :key="chave"
              class="lista__item"
            >
              <span class="lista__nome">{{ origemRotulos[chave] ?? chave }}</span>
              <strong class="lista__total">{{ total }}</strong>
            </li>
          </ul>
        </article>

        <article class="card">
          <h2 class="card__titulo">Por qualificação</h2>
          <ul class="lista">
            <li
              v-for="(total, chave) in resumo.leadsPorQualificacao"
              :key="chave"
              class="lista__item"
            >
              <span class="lista__nome">{{ qualificacaoRotulos[chave] ?? chave }}</span>
              <strong class="lista__total">{{ total }}</strong>
            </li>
          </ul>
        </article>

        <article class="card">
          <h2 class="card__titulo">Por categoria</h2>
          <ul class="lista">
            <li
              v-for="(total, chave) in resumo.leadsPorCategoria"
              :key="chave"
              class="lista__item"
            >
              <span class="lista__nome">{{ chave }}</span>
              <strong class="lista__total">{{ total }}</strong>
            </li>
          </ul>
        </article>

        <article class="card">
          <h2 class="card__titulo">Distribuição de fit</h2>
          <ul class="lista">
            <li class="lista__item">
              <span class="lista__nome">Alto (70+)</span>
              <strong class="lista__total">{{ resumo.distribuicaoScoreFit.alto }}</strong>
            </li>
            <li class="lista__item">
              <span class="lista__nome">Médio (40–69)</span>
              <strong class="lista__total">{{ resumo.distribuicaoScoreFit.medio }}</strong>
            </li>
            <li class="lista__item">
              <span class="lista__nome">Baixo (&lt;40)</span>
              <strong class="lista__total">{{ resumo.distribuicaoScoreFit.baixo }}</strong>
            </li>
            <li class="lista__item">
              <span class="lista__nome">Sem score</span>
              <strong class="lista__total">{{ resumo.distribuicaoScoreFit.semScore }}</strong>
            </li>
          </ul>
        </article>
      </section>
    </template>
  </div>
</template>

<style scoped>
.pagina__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 2rem;
}

.pagina__titulo {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  color: #0f172a;
}

.pagina__subtitulo {
  margin: 0;
  color: #64748b;
}

.pagina__estado {
  color: #64748b;
}

.metricas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.metrica {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: var(--sombra-card);
}

.metrica__valor {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  color: var(--pescou-azul-escuro);
}

.metrica__rotulo {
  color: #64748b;
  font-size: 0.875rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.card {
  background: #fff;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: var(--sombra-card);
  border: 1px solid #e2e8f0;
}

.card__titulo {
  margin: 0 0 1rem;
  font-size: 1rem;
  color: var(--pescou-azul-escuro);
}

.card__vazio {
  margin: 0;
  color: #94a3b8;
}

.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.lista__item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.lista__cor {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.lista__nome {
  flex: 1;
  color: #475569;
}

.lista__total {
  color: #0f172a;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}

.btn--secundario {
  background: rgba(0, 82, 255, 0.08);
  color: var(--pescou-azul-escuro);
}

.btn--secundario:hover {
  background: rgba(0, 82, 255, 0.14);
}
</style>
