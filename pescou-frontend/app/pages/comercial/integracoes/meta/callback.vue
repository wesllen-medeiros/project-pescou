<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'modulo-comercial'],
  layout: 'auth',
})

const route = useRoute()
const { processarCallbackMeta } = useComercial()
const { exibir } = useToast()

const processando = ref(true)
const sucesso = ref(false)
const mensagemErro = ref('')

onMounted(async () => {
  const code = route.query.code
  const erroOAuth = route.query.error
  const erroDescricao = route.query.error_description

  if (typeof erroOAuth === 'string') {
    mensagemErro.value =
      typeof erroDescricao === 'string'
        ? decodeURIComponent(erroDescricao.replace(/\+/g, ' '))
        : 'Autorização cancelada ou negada pela Meta.'
    processando.value = false
    return
  }

  if (typeof code !== 'string' || !code) {
    mensagemErro.value = 'Código de autorização não recebido. Tente conectar novamente.'
    processando.value = false
    return
  }

  const redirectUri = `${window.location.origin}/comercial/integracoes/meta/callback`

  try {
    await processarCallbackMeta(code, redirectUri)
    sucesso.value = true
    exibir('Conta Meta conectada com sucesso!', 'sucesso')
    await navigateTo('/comercial/integracoes')
  } catch {
    mensagemErro.value =
      'Não foi possível concluir a conexão. Verifique META_APP_SECRET e redirect URI no app Meta.'
    exibir('Falha ao conectar conta Meta.', 'erro')
  } finally {
    processando.value = false
  }
})
</script>

<template>
  <div class="callback">
    <div class="callback__card">
      <template v-if="processando">
        <p class="callback__titulo">Conectando à Meta...</p>
        <p class="callback__texto">Aguarde enquanto validamos a autorização.</p>
      </template>

      <template v-else-if="sucesso">
        <p class="callback__titulo">Conectado!</p>
        <p class="callback__texto">Redirecionando para integrações...</p>
      </template>

      <template v-else>
        <p class="callback__titulo">Falha na conexão</p>
        <p class="callback__texto">{{ mensagemErro }}</p>
        <NuxtLink to="/comercial/integracoes" class="callback__link">
          Voltar para integrações
        </NuxtLink>
      </template>
    </div>
  </div>
</template>

<style scoped>
.callback {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: var(--pescou-fundo-escuro);
}

.callback__card {
  width: 100%;
  max-width: 420px;
  padding: 2rem;
  border-radius: 16px;
  background: #fff;
  text-align: center;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

.callback__titulo {
  margin: 0 0 0.75rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--pescou-azul-escuro);
}

.callback__texto {
  margin: 0;
  color: #64748b;
  line-height: 1.6;
}

.callback__link {
  display: inline-block;
  margin-top: 1.25rem;
  color: var(--pescou-azul-escuro);
  font-weight: 600;
  text-decoration: none;
}

.callback__link:hover {
  text-decoration: underline;
}
</style>
