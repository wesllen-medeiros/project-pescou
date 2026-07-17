export type PapelUsuario =
  | 'admin_plataforma'
  | 'admin_tenant'
  | 'gestor_comercial'
  | 'vendedor'
  | 'gestor_marketing'
  | 'marketing'

export type ModuloId = 'comercial' | 'marketing' | 'plataforma'

export interface Usuario {
  id: string
  tenantId: string | null
  email: string
  nome: string
  papel: PapelUsuario
  ativo: boolean
  modulosHabilitados: string[]
  criadoEm: string
  atualizadoEm: string
}

export interface LoginResposta {
  accessToken: string
  usuario: Usuario
}
