import type { LoginResposta, Usuario } from '~/types/auth'

const TOKEN_COOKIE = 'pescou_token'

export function useAutenticacao() {
  const token = useCookie<string | null>(TOKEN_COOKIE, {
    maxAge: 60 * 60 * 8,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })

  const usuario = useState<Usuario | null>('auth-usuario', () => null)
  const carregando = useState('auth-carregando', () => false)

  const autenticado = computed(() => Boolean(token.value))

  async function fazerLogin(email: string, senha: string) {
    carregando.value = true

    try {
      const { apiCore } = useApi()
      const resposta = await apiCore<LoginResposta>('/auth/login', {
        method: 'POST',
        body: { email, senha },
      })

      token.value = resposta.accessToken
      usuario.value = resposta.usuario
      return resposta
    } finally {
      carregando.value = false
    }
  }

  async function buscarPerfil() {
    if (!token.value) {
      usuario.value = null
      return null
    }

    carregando.value = true

    try {
      const { apiCore } = useApi()
      const perfil = await apiCore<Usuario>('/auth/me')
      usuario.value = perfil
      return perfil
    } catch {
      token.value = null
      usuario.value = null
      return null
    } finally {
      carregando.value = false
    }
  }

  function sair() {
    const { limparModulo } = useModulo()
    token.value = null
    usuario.value = null
    limparModulo()
    navigateTo('/login')
  }

  return {
    token,
    usuario,
    carregando,
    autenticado,
    fazerLogin,
    buscarPerfil,
    sair,
  }
}
