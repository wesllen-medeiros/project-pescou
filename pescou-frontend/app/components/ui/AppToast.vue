<script setup lang="ts">
const { toasts, fechar } = useToast()
</script>

<template>
  <div class="toast-container" aria-live="polite">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.tipo}`"
      >
        <span>{{ toast.mensagem }}</span>
        <button type="button" class="toast__fechar" @click="fechar(toast.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.toast {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 280px;
  padding: 0.875rem 1rem;
  border-radius: var(--radius-md);
  color: #fff;
  box-shadow: var(--sombra-card);
}

.toast--sucesso {
  background: var(--color-sucesso);
}

.toast--erro {
  background: var(--color-erro);
}

.toast--alerta {
  background: var(--color-alerta);
  color: #1e293b;
}

.toast__fechar {
  margin-left: auto;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  cursor: pointer;
  line-height: 1;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(1rem);
}
</style>
