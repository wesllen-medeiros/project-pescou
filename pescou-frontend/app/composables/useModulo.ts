import type { ModuloId } from '~/types/modulos'

const MODULO_COOKIE = 'pescou_modulo'

export function useModulo() {
  const moduloAtivo = useCookie<ModuloId | null>(MODULO_COOKIE, {
    maxAge: 60 * 60 * 8,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })

  const config = useRuntimeConfig()

  function obterApiBase(modulo: ModuloId = moduloAtivo.value ?? 'comercial'): string {
    if (modulo === 'comercial') {
      return config.public.apiComercialBase
    }

    return config.public.apiCoreBase
  }

  function selecionarModulo(modulo: ModuloId) {
    moduloAtivo.value = modulo
  }

  function limparModulo() {
    moduloAtivo.value = null
  }

  return {
    moduloAtivo,
    obterApiBase,
    selecionarModulo,
    limparModulo,
  }
}
