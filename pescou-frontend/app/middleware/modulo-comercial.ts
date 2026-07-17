const PAPEIS_COMERCIAL = [
  'admin_tenant',
  'gestor_comercial',
  'vendedor',
] as const

export default defineNuxtRouteMiddleware(() => {
  const { moduloAtivo } = useModulo()
  const { usuario } = useAutenticacao()

  if (moduloAtivo.value !== 'comercial') {
    return navigateTo('/modulos')
  }

  if (usuario.value && !PAPEIS_COMERCIAL.includes(usuario.value.papel as (typeof PAPEIS_COMERCIAL)[number])) {
    return navigateTo('/modulos')
  }
})
