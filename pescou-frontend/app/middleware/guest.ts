export default defineNuxtRouteMiddleware(() => {
  const { autenticado } = useAutenticacao()

  if (autenticado.value) {
    return navigateTo('/')
  }
})
