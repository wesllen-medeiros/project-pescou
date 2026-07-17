export function useApi() {
  const config = useRuntimeConfig()
  const { token } = useAutenticacao()
  const { obterApiBase } = useModulo()

  function obterBaseCore(): string {
    if (import.meta.server) {
      return config.apiCoreInternalBase
    }

    return config.public.apiCoreBase
  }

  function obterBaseComercial(): string {
    if (import.meta.server) {
      return config.apiComercialInternalBase
    }

    return config.public.apiComercialBase
  }

  async function api<T>(
    caminho: string,
    opcoes: Parameters<typeof $fetch<T>>[1] = {},
    baseUrl?: string,
  ): Promise<T> {
    const headers = new Headers(opcoes.headers as HeadersInit)

    if (token.value) {
      headers.set('Authorization', `Bearer ${token.value}`)
    }

    const base = baseUrl ?? obterApiBase()

    return $fetch<T>(`${base}${caminho}`, {
      ...opcoes,
      headers,
    })
  }

  function apiCore<T>(
    caminho: string,
    opcoes: Parameters<typeof $fetch<T>>[1] = {},
  ) {
    return api<T>(caminho, opcoes, obterBaseCore())
  }

  function apiComercial<T>(
    caminho: string,
    opcoes: Parameters<typeof $fetch<T>>[1] = {},
  ) {
    return api<T>(caminho, opcoes, obterBaseComercial())
  }

  return { api, apiCore, apiComercial }
}
