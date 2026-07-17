<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const email = ref('')
const senha = ref('')
const erro = ref('')

const { fazerLogin, carregando } = useAutenticacao()
const { exibir } = useToast()

async function handleSubmit() {
  erro.value = ''

  try {
    await fazerLogin(email.value, senha.value)
    exibir('Login realizado com sucesso!')
    await navigateTo('/modulos')
  } catch {
    erro.value = 'E-mail ou senha inválidos. Tente novamente.'
    exibir('Credenciais inválidas.', 'erro')
  }
}
</script>

<template>
  <div class="login">
    <div class="login__marca">
      <img
        src="/brand/login.png"
        alt="Pescou — Mais leads, mais vendas, menos esforço"
        class="login__logo"
      />
    </div>

    <form class="login__form" @submit.prevent="handleSubmit">
      <h1 class="login__titulo">Entrar</h1>

      <label class="login__campo">
        <span>E-mail</span>
        <input
          v-model="email"
          type="email"
          required
          autocomplete="email"
          placeholder="seu@email.com"
        />
      </label>

      <label class="login__campo">
        <span>Senha</span>
        <input
          v-model="senha"
          type="password"
          required
          autocomplete="current-password"
          placeholder="••••••••"
        />
      </label>

      <p v-if="erro" class="login__erro" role="alert">{{ erro }}</p>

      <button type="submit" class="login__botao" :disabled="carregando">
        <span v-if="carregando" class="login__spinner" />
        {{ carregando ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.login__marca {
  text-align: center;
}

.login__logo {
  width: 100%;
  max-width: 320px;
  height: auto;
}

.login__form {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(64, 169, 255, 0.15);
  border-radius: 16px;
  padding: 2rem;
  backdrop-filter: blur(8px);
}

.login__titulo {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
  color: #f1f5f9;
  text-align: center;
}

.login__campo {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.login__campo span {
  font-size: 0.875rem;
  color: #94a3b8;
}

.login__campo input {
  padding: 0.75rem 1rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: var(--radius-md);
  background: rgba(15, 23, 42, 0.6);
  color: #f8fafc;
  transition: border-color 0.2s;
}

.login__campo input:focus {
  outline: none;
  border-color: var(--pescou-azul-claro);
}

.login__erro {
  margin: 0 0 1rem;
  color: var(--color-erro);
  font-size: 0.875rem;
  text-align: center;
}

.login__botao {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem;
  border: none;
  border-radius: var(--radius-md);
  background: var(--pescou-azul-escuro);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.login__botao:hover:not(:disabled) {
  background: var(--pescou-azul-claro);
}

.login__botao:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login__spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: girar 0.7s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}
</style>
