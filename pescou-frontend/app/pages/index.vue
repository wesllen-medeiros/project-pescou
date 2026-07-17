<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { moduloAtivo } = useModulo()

onMounted(() => {
  if (!moduloAtivo.value) {
    navigateTo('/modulos')
  }
})

const { usuario } = useAutenticacao()

const papelFormatado = computed(() =>
  usuario.value?.papel.replace(/_/g, ' ') ?? '',
)
</script>

<template>
  <div class="dashboard">
    <header class="dashboard__header">
      <div>
        <h1 class="dashboard__titulo">Dashboard</h1>
        <p class="dashboard__subtitulo">
          Bem-vindo ao Pescou, {{ usuario?.nome }}.
        </p>
      </div>
    </header>

    <section class="dashboard__cards">
      <article class="card">
        <h2 class="card__titulo">Seu perfil</h2>
        <dl class="card__lista">
          <div>
            <dt>E-mail</dt>
            <dd>{{ usuario?.email }}</dd>
          </div>
          <div>
            <dt>Papel</dt>
            <dd class="card__badge">{{ papelFormatado }}</dd>
          </div>
          <div v-if="usuario?.tenantId">
            <dt>Tenant ID</dt>
            <dd class="card__mono">{{ usuario.tenantId }}</dd>
          </div>
        </dl>
      </article>

      <article class="card card--destaque">
        <h2 class="card__titulo">Próximos passos</h2>
        <ul class="card__passos">
          <li>Módulo Comercial — prospecção e funil de leads</li>
          <li>Módulo Marketing — análise de posicionamento</li>
          <li>Integração Meta OAuth por tenant</li>
        </ul>
      </article>
    </section>
  </div>
</template>

<style scoped>
.dashboard__header {
  margin-bottom: 2rem;
}

.dashboard__titulo {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  color: #0f172a;
}

.dashboard__subtitulo {
  margin: 0;
  color: #64748b;
}

.dashboard__cards {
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

.card--destaque {
  border-color: rgba(0, 82, 255, 0.2);
  background: linear-gradient(
    135deg,
    rgba(64, 169, 255, 0.06) 0%,
    #fff 60%
  );
}

.card__titulo {
  margin: 0 0 1rem;
  font-size: 1rem;
  color: var(--pescou-azul-escuro);
}

.card__lista {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card__lista dt {
  font-size: 0.75rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.card__lista dd {
  margin: 0.15rem 0 0;
  font-weight: 500;
}

.card__badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: rgba(0, 82, 255, 0.1);
  color: var(--pescou-azul-escuro);
  font-size: 0.875rem;
  text-transform: capitalize;
}

.card__mono {
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
  word-break: break-all;
}

.card__passos {
  margin: 0;
  padding-left: 1.25rem;
  color: #475569;
  line-height: 1.7;
}
</style>
