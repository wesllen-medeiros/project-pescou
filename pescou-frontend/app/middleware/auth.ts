export default defineNuxtRouteMiddleware(async () => {
  const { autenticado, buscarPerfil } = useAutenticacao()

  if (!autenticado.value) {
    return navigateTo('/login')
  }

  await buscarPerfil()
})
